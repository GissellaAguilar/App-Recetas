import type { Recipe } from '../types/recipe';
import { normalizeRecipeForSave } from './recipeLogic';
import { db, storage, isFirebaseConfigured } from './firebase';
import { sanitizeForFirestore } from './authService';
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  increment 
} from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';

const STORAGE_KEY = 'recetas_perfectas_data';
const DRAFTS_KEY = 'recetas_perfectas_drafts';

type Listener = () => void;
const listeners: Set<Listener> = new Set();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

const SIMULATED_RECIPE_IDS = new Set([
  'receta-pasta-carbonara',
  'receta-torta-chocolate',
  'receta-ensalada-quinoa',
  'receta-risotto-champinones',
  'receta-mojito-clasico'
]);

/**
 * Carga inicial de recetas reales desde localStorage
 */
function loadLocalRecipes(): Recipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Filtrar cualquier receta simulada previa
      const realOnly = parsed.filter((r: Recipe) => !SIMULATED_RECIPE_IDS.has(r.id));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(realOnly));
      return realOnly;
    }
    return [];
  } catch (err) {
    console.warn('Error al leer de localStorage:', err);
    return [];
  }
}

function loadLocalDrafts(): Recipe[] {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.warn('Error al leer borradores de localStorage:', err);
    return [];
  }
}

let inMemoryRecipes: Recipe[] = loadLocalRecipes();
let inMemoryDrafts: Recipe[] = loadLocalDrafts();

function persistLocalRecipes(recipes: Recipe[]) {
  inMemoryRecipes = recipes;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  } catch (err) {
    console.error('Error al guardar en localStorage:', err);
  }
  notifyListeners();
}

function persistLocalDrafts(drafts: Recipe[]) {
  inMemoryDrafts = drafts;
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch (err) {
    console.error('Error al guardar borradores:', err);
  }
  notifyListeners();
}

export const recipeRepository = {
  /**
   * Suscribe un componente a cambios en el catálogo de recetas
   */
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /**
   * Obtiene la lista completa de recetas (en memoria/local)
   */
  getAll(): Recipe[] {
    return [...inMemoryRecipes];
  },

  /**
   * Obtiene recetas públicas del ecosistema
   */
  getPublicRecipes(): Recipe[] {
    return inMemoryRecipes.filter(r => r.isPublic !== false && !r.isDraft);
  },

  /**
   * Obtiene recetas creadas por un usuario determinado
   */
  getByAuthor(authorId: string): Recipe[] {
    return inMemoryRecipes.filter(r => (r.authorId === authorId || r.userId === authorId) && !r.isDraft);
  },

  /**
   * Obtiene recetas guardadas de otros autores
   */
  getSavedRecipes(savedIds: string[]): Recipe[] {
    const set = new Set(savedIds);
    return inMemoryRecipes.filter(r => set.has(r.id));
  },

  /**
   * Obtiene borradores activos
   */
  getDrafts(userId?: string): Recipe[] {
    if (!userId) return [...inMemoryDrafts];
    return inMemoryDrafts.filter(d => !d.userId || d.userId === userId);
  },

  /**
   * Guarda un borrador
   */
  saveDraft(draftData: Partial<Recipe>): Recipe {
    const id = draftData.id || `draft-${Date.now()}`;
    const draft: Recipe = {
      id,
      title: draftData.title || 'Borrador sin título',
      imageUrl: draftData.imageUrl || '',
      prepTime: draftData.prepTime || '00:15',
      servings: draftData.servings || '2',
      budget: draftData.budget || 'Bajo',
      difficulty: draftData.difficulty || 1,
      rating: 5,
      ratingAverage: 5,
      ratingsCount: 0,
      savedCount: 0,
      category: draftData.category || 'Carnes',
      tags: draftData.tags || [],
      isFavorite: false,
      isPublic: false,
      isDraft: true,
      userId: draftData.userId || 'usuario-local',
      authorId: draftData.authorId || 'usuario-local',
      authorName: draftData.authorName || 'Tú',
      authorPhotoURL: draftData.authorPhotoURL || '',
      views: 0,
      ingredientLists: draftData.ingredientLists || [{ portionName: 'Ingredientes', items: [] }],
      instructions: draftData.instructions || [],
      chefNotes: draftData.chefNotes || '',
      sourceUrl: draftData.sourceUrl || '',
      createdAt: draftData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const existingIdx = inMemoryDrafts.findIndex(d => d.id === id);
    let updated: Recipe[];
    if (existingIdx >= 0) {
      updated = inMemoryDrafts.map(d => d.id === id ? draft : d);
    } else {
      updated = [draft, ...inMemoryDrafts];
    }
    persistLocalDrafts(updated);
    return draft;
  },

  /**
   * Elimina un borrador
   */
  deleteDraft(id: string): boolean {
    const updated = inMemoryDrafts.filter(d => d.id !== id);
    persistLocalDrafts(updated);
    return true;
  },

  /**
   * Obtiene una receta por su id (busca en recetas y borradores)
   */
  getById(id: string): Recipe | undefined {
    const found = inMemoryRecipes.find(r => String(r.id) === String(id));
    if (found) return found;
    return inMemoryDrafts.find(d => String(d.id) === String(id));
  },

  /**
   * Obtiene el conteo en tiempo real de recetas favoritas
   */
  getFavoritesCount(): number {
    return inMemoryRecipes.filter(r => r.isFavorite).length;
  },

  /**
   * Alterna el estado de favorito de una receta
   */
  async toggleFavorite(id: string): Promise<boolean> {
    const recipe = inMemoryRecipes.find(r => String(r.id) === String(id));
    if (!recipe) return false;

    const newFav = !recipe.isFavorite;
    const updated = inMemoryRecipes.map(r => 
      String(r.id) === String(id) ? { ...r, isFavorite: newFav } : r
    );
    persistLocalRecipes(updated);

    if (isFirebaseConfigured && db) {
      try {
        const recipeRef = doc(db, 'recipes', id);
        await updateDoc(recipeRef, { isFavorite: newFav });
      } catch (err) {
        console.warn('Sync Firebase toggleFavorite error:', err);
      }
    }

    return newFav;
  },

  /**
   * Incrementa el contador de vistas al abrir el detalle
   */
  async incrementViews(id: string): Promise<number> {
    let newViews = 0;
    const updated = inMemoryRecipes.map(r => {
      if (String(r.id) === String(id)) {
        newViews = (r.views || 0) + 1;
        return { ...r, views: newViews };
      }
      return r;
    });
    persistLocalRecipes(updated);

    if (isFirebaseConfigured && db) {
      try {
        const recipeRef = doc(db, 'recipes', id);
        await updateDoc(recipeRef, { views: increment(1) });
      } catch (err) {
        console.warn('Sync Firebase incrementViews error:', err);
      }
    }

    return newViews;
  },

  /**
   * Guarda o actualiza una receta respetando las reglas de negocio
   */
  async save(recipeData: Partial<Recipe>): Promise<Recipe> {
    const existing = recipeData.id ? this.getById(recipeData.id) : undefined;
    const normalized = normalizeRecipeForSave(recipeData, existing);

    // Subir imagen a Firebase Storage si es un Data URL base64 para no saturar Firestore ni LocalStorage
    if (isFirebaseConfigured && storage && normalized.imageUrl && normalized.imageUrl.startsWith('data:image/')) {
      try {
        const storageRef = ref(storage, `recipes/${normalized.userId || 'general'}/${normalized.id}.jpg`);
        await uploadString(storageRef, normalized.imageUrl, 'data_url');
        const downloadUrl = await getDownloadURL(storageRef);
        normalized.imageUrl = downloadUrl;
      } catch (err) {
        console.warn('Error subiendo imagen a Firebase Storage, conservando copia local:', err);
      }
    }

    // Si era un borrador que ahora se publica/guarda, eliminarlo de borradores
    if (normalized.id && inMemoryDrafts.some(d => d.id === normalized.id)) {
      this.deleteDraft(normalized.id);
    }

    let updatedList: Recipe[];
    if (existing && inMemoryRecipes.some(r => r.id === normalized.id)) {
      updatedList = inMemoryRecipes.map(r => 
        String(r.id) === String(normalized.id) ? normalized : r
      );
    } else {
      updatedList = [normalized, ...inMemoryRecipes];
    }
    persistLocalRecipes(updatedList);

    if (isFirebaseConfigured && db) {
      try {
        const recipeRef = doc(db, 'recipes', normalized.id);
        await setDoc(recipeRef, sanitizeForFirestore(normalized), { merge: true });
      } catch (err) {
        console.warn('Sync Firebase save error:', err);
      }
    }

    return normalized;
  },

  /**
   * Actualiza los datos de valoración de una receta
   */
  updateRating(recipeId: string, ratingAverage: number, ratingsCount: number) {
    const updated = inMemoryRecipes.map(r => 
      r.id === recipeId ? { ...r, ratingAverage, ratingsCount } : r
    );
    persistLocalRecipes(updated);
  },

  /**
   * Actualiza el conteo de guardados
   */
  updateSavedCount(recipeId: string, delta: number) {
    const updated = inMemoryRecipes.map(r => 
      r.id === recipeId ? { ...r, savedCount: Math.max(0, (r.savedCount || 0) + delta) } : r
    );
    persistLocalRecipes(updated);
  },

  /**
   * Elimina una receta del catálogo
   */
  async delete(id: string): Promise<boolean> {
    const updated = inMemoryRecipes.filter(r => String(r.id) !== String(id));
    persistLocalRecipes(updated);
    this.deleteDraft(id);

    if (isFirebaseConfigured && db) {
      try {
        const recipeRef = doc(db, 'recipes', id);
        await deleteDoc(recipeRef);
      } catch (err) {
        console.warn('Sync Firebase delete error:', err);
      }
    }

    return true;
  },

  /**
   * Sincroniza desde Firestore si está disponible
   */
  async syncWithCloud(): Promise<void> {
    if (!isFirebaseConfigured || !db) return;
    try {
      const snap = await getDocs(collection(db, 'recipes'));
      if (!snap.empty) {
        const cloudRecipes: Recipe[] = [];
        snap.forEach(d => {
          cloudRecipes.push({ ...d.data(), id: d.id } as Recipe);
        });
        if (cloudRecipes.length > 0) {
          const mergedMap = new Map<string, Recipe>();
          // Mantener locales existentes
          inMemoryRecipes.forEach(r => mergedMap.set(r.id, r));
          // Incorporar o actualizar con recetas de la nube
          cloudRecipes.forEach(r => mergedMap.set(r.id, r));
          persistLocalRecipes(Array.from(mergedMap.values()));
        }
      }
    } catch (err) {
      console.warn('No se pudo sincronizar con Firestore, operando con caché local:', err);
    }
  }
};
