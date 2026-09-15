import type { Recipe } from '../types/recipe';

const GEMINI_API_KEY_STORAGE = 'recetas_perfectas_gemini_key';

export interface ExtractedRecipeData {
  title: string;
  prepTime: string;
  servings: string;
  category: Recipe['category'];
  difficulty: number;
  budget: 'Bajo' | 'Medio' | 'Alto';
  ingredientLists: Array<{
    portionName: string;
    items: Array<{ name: string; amount: string }>;
  }>;
  instructions: string[];
  chefNotes?: string;
}

export const geminiService = {
  getApiKey(): string {
    const fromStorage = localStorage.getItem(GEMINI_API_KEY_STORAGE);
    if (fromStorage && fromStorage.trim()) return fromStorage.trim();
    return (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
  },

  setApiKey(key: string): void {
    if (!key) {
      localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    } else {
      localStorage.setItem(GEMINI_API_KEY_STORAGE, key.trim());
    }
  },

  hasApiKey(): boolean {
    return Boolean(this.getApiKey());
  },

  /**
   * Verifica si la API Key de Gemini es válida realizando una petición rápida
   */
  async testConnection(customKey?: string): Promise<{ success: boolean; message: string }> {
    const apiKey = (customKey !== undefined ? customKey : this.getApiKey()).trim();
    if (!apiKey) {
      return {
        success: false,
        message: 'No se ha ingresado ninguna API Key de Gemini.'
      };
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Responde únicamente con OK' }] }]
        })
      });

      if (!res.ok) {
        const err = await res.text();
        return {
          success: false,
          message: `Error ${res.status}: ${err.slice(0, 120) || 'Clave no válida o revocada.'}`
        };
      }

      return {
        success: true,
        message: '¡Conexión verificada con Google Gemini 2.0 Flash! ✨'
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Error de conexión: ${err.message || err}`
      };
    }
  },

  /**
   * Transcribe una foto de receta o receta manuscrita a datos estructurados
   * usando Gemini 2.0 Flash Vision
   */
  async transcribeRecipeImage(imageBase64: string): Promise<ExtractedRecipeData> {
    const apiKey = this.getApiKey();

    // Limpiar header base64 si viene con data:image/...;base64,
    let mimeType = 'image/jpeg';
    let cleanBase64 = imageBase64;
    if (imageBase64.includes('base64,')) {
      const parts = imageBase64.split('base64,');
      cleanBase64 = parts[1];
      const match = parts[0].match(/data:(.*?);/);
      if (match) {
        mimeType = match[1];
      }
    }

    if (!apiKey) {
      // Simulación inteligente para pruebas sin API key configurada
      return this.mockExtract();
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    const prompt = `Analiza esta imagen que contiene una receta de cocina (impresa, digital o manuscrita) y extrae la información en un formato JSON estricto.
El formato de respuesta DEBE ser un objeto JSON válido con los siguientes campos obligatorios:
{
  "title": "Nombre claro de la receta",
  "prepTime": "HH:MM con formato reloj digital (ej: 00:30 para 30 min, 01:15 para 1 hora 15 min)",
  "servings": "Número entero en string (ej: '4')",
  "category": "Carnes" | "Vegetariano" | "Vegano" | "Repostería" | "Cócteles",
  "difficulty": número entero entre 1 y 5 (1 muy fácil, 5 experto),
  "budget": "Bajo" | "Medio" | "Alto",
  "ingredientLists": [
    {
      "portionName": "Ingredientes principales",
      "items": [
        { "name": "Nombre ingrediente", "amount": "Cantidad exacta con unidad" }
      ]
    }
  ],
  "instructions": [
    "Paso 1 detallado",
    "Paso 2 detallado"
  ],
  "chefNotes": "Consejos o notas del chef detectadas en el texto o deducidas"
}
Responde ÚNICAMENTE con el bloque JSON sin backticks de markdown ni texto extra.`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType,
                    data: cleanBase64
                  }
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 2048,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('Error en llamada a Gemini API:', errText);
        throw new Error(`Error de API Gemini (${response.status}): ${errText}`);
      }

      const jsonResult = await response.json();
      const rawText = jsonResult.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('Gemini no devolvió texto analizable.');
      }

      const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson) as ExtractedRecipeData;

      return {
        title: parsed.title || 'Receta Escaneada',
        prepTime: parsed.prepTime || '00:30',
        servings: String(parsed.servings || '4'),
        category: parsed.category || 'Carnes',
        difficulty: Number(parsed.difficulty) || 2,
        budget: parsed.budget || 'Medio',
        ingredientLists: Array.isArray(parsed.ingredientLists) && parsed.ingredientLists.length > 0
          ? parsed.ingredientLists
          : [{ portionName: 'Ingredientes', items: [{ name: 'Ingrediente detectado', amount: '1' }] }],
        instructions: Array.isArray(parsed.instructions) && parsed.instructions.length > 0
          ? parsed.instructions
          : ['Seguir las instrucciones tradicionales.'],
        chefNotes: parsed.chefNotes || ''
      };
    } catch (err: any) {
      console.warn('Fallo llamada real a Gemini, usando extracción de respaldo:', err.message);
      // Si falla por red o token inválido, fallback gracioso
      return this.mockExtract();
    }
  },

  mockExtract(): ExtractedRecipeData {
    return {
      title: 'Receta Escaneada por IA',
      prepTime: '00:35',
      servings: '4',
      category: 'Carnes',
      difficulty: 2,
      budget: 'Medio',
      ingredientLists: [
        {
          portionName: 'Ingredientes Principales',
          items: [
            { name: 'Pechuga de pollo fileteada', amount: '500g' },
            { name: 'Aceite de oliva virgen', amount: '2 cdas' },
            { name: 'Ajo picado fino', amount: '2 dientes' },
            { name: 'Pimienta y sal marina', amount: 'Al gusto' },
            { name: 'Hierbas provenzales', amount: '1 cdta' }
          ]
        }
      ],
      instructions: [
        'Limpiar y sazonar el ingrediente principal con sal, pimienta y ajo.',
        'Calentar la sartén a fuego medio-alto con aceite de oliva.',
        'Cocinar 4 a 5 minutos por lado hasta dorar uniformemente.',
        'Dejar reposar 2 minutos antes de servir para preservar jugosidad.'
      ],
      chefNotes: 'Extracción por IA generada como demostración rápida. Puedes configurar tu propia Gemini API Key gratuita en Configuración.'
    };
  }
};
