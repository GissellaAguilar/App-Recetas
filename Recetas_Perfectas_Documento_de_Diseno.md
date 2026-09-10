Recetas Perfectas: Documento de Diseño Consensuado
1. Contexto y Problema Raíz
¿Qué problema resuelve? Centralizar, organizar y consultar un recetario culinario personal e interactivo desde dispositivos móviles (iOS y Android) y navegador web, permitiendo registrar recetas detalladas con ingredientes agrupados por porciones, pasos ordenados, notas del chef y fotografías, con funcionamiento fluido incluso sin conexión a internet.
Criterio de Éxito / Resultado esperado: Disponer de una aplicación móvil multiplataforma desarrollada en Ionic + React + Capacitor conectada directamente a Firebase (Spark Plan, costo $0), que permita probar la cámara tanto en local como en móvil, filtrar dinámicamente recetas por chips y texto, alternar favoritos en tiempo real y personalizar el tema visual.
2. Enfoque Seleccionado y Justificación
Decisión: Arquitectura Client-First con Ionic + React y Firebase Directo (Cloud Firestore, Firebase Storage y Firebase Auth) complementada con @capacitor/camera y @ionic/pwa-elements.
Justificación: Al ser una aplicación orientada a uso personal que parte de un prototipo, este enfoque elimina la complejidad operativa y los costos de mantener un servidor dedicado (ej. Spring Boot + Cloud SQL). Ofrece persistencia offline nativa, almacenamiento de fotos gestionado y capacidad de probar la cámara en el navegador web local de inmediato.
Trade-offs Aceptados:
Las reglas de negocio (como el cálculo de tags automáticos y la conjunción de filtros) residen en el cliente React en lugar de un backend centralizado.
La búsqueda y filtrado operan en memoria local sobre las recetas del usuario en lugar de un motor de búsqueda externo en la nube.
3. Delimitación del Alcance
✅ Dentro del Alcance (In-Scope / MVP)
Frontend Móvil y Web: Interfaz en Ionic con React, enrutamiento por pestañas (IonTabs) y tipografía 'Literata'.
Prueba y Captura de Cámara Unificada: Uso de @capacitor/camera con @ionic/pwa-elements para ejecutar la cámara/galería tanto en navegador web local como en iOS y Android.
Optimización de Imágenes: Compresión automática en cliente (calidad 80%, máx 1280px) antes de subir a Firebase Storage, además de soporte para presets locales y enlaces externos.
Modelo de Dominio Culinario Completo: Soporte para ingredientLists multi-porción, pasos reindexables, dificultad (1 a 5), calificación (1 a 5), porciones, presupuesto y notas del chef.
Filtrado y Búsqueda Reactiva (AND): Búsqueda insensible a mayúsculas sobre el título, combinada con chips de categoría, dificultad baja (<= 2) y bajo presupuesto (budget === 'Bajo').
Favoritos y Métricas: Toggle reactivo de isFavorite con badge dinámico en la barra de navegación y contador acumulativo de views para el listado de recetas populares en Home.
Personalización de Temas: Conmutador para 4 esquemas visuales ('vanilla', 'sage', 'ocean', 'rose') persistidos en almacenamiento local.
Seguridad y Aislamiento: Inicio de sesión único con Firebase Auth (Email/Contraseña persistente) y reglas en Firestore/Storage vinculadas a userId.
⛔ Fuera de Alcance (Anti-Scope / Descartado para el MVP)
❌ Servidor intermedio dedicado (Spring Boot, Node.js) o base de datos relacional Cloud SQL.
❌ Funciones de red social pública (comentarios abiertos, sistema de seguidores, registro masivo de usuarios).
❌ Servicios serverless de pago o llamadas a Cloud Functions (plan Blaze).
❌ Motores de búsqueda externos de texto completo (como Algolia o Typesense).
4. Especificación Detallada (Co-Diseñada por Secciones)
4.1. Modelo de Datos en Firestore (recipes)
export type Category = 'Vegetariano' | 'Vegano' | 'Carnes' | 'Repostería' | 'Cócteles' | 'Otro';
export type BudgetLevel = 'Bajo' | 'Medio' | 'Alto';
export interface IngredientItem {
  name: string;
  amount: string;
}
export interface IngredientList {
  portionName: string; // Ej: "Para 2 personas", "Masa", "Relleno"
  items: IngredientItem[];
}
export interface Recipe {
  id?: string;
  userId: string;
  isPublic: boolean; // false en MVP (preparado para multiusuario futuro)
  title: string;
  imageUrl?: string;
  imageStoragePath?: string;
  prepTime?: string;
  servings?: string;
  budget?: BudgetLevel;
  rating?: number; // 1-5
  difficulty?: number; // 1-5
  category: Category;
  tags: string[]; // Autocalculado: incluye category y 'Bajo Presupuesto' si budget === 'Bajo'
  isFavorite: boolean;
  views: number;
  ingredientLists: IngredientList[];
  instructions: string[];
  chefNotes?: string;
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
}
4.2. Flujo de Captura y Almacenamiento de Fotos
Integración: Inicialización de defineCustomElements(window) en src/main.tsx.
Invocación: Camera.getPhoto({ resultType: CameraResultType.Uri, source: CameraSource.Prompt, quality: 80, width: 1280, height: 1280 }).
Persistencia en Nube: Carga hacia users/{userId}/recipes/{recipeId}_{timestamp}.jpg en Firebase Storage; obtención de URL pública vía getDownloadURL.
Limpieza: Al editar o borrar una receta, se elimina el archivo previo referenciado en imageStoragePath.
4.3. Seguridad y Persistencia Offline
Firebase Auth: Sesión persistente con indexedDBLocalPersistence. Inicio de sesión único.
Reglas Firestore (firestore.rules):
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /recipes/{recipeId} {
      allow write: if request.auth != null && request.auth.uid == request.resource.data.userId;
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
      allow read: if request.auth != null && (
        resource.data.userId == request.auth.uid || resource.data.isPublic == true
      );
    }
  }
}
Reglas Storage (storage.rules): Escritura permitida únicamente bajo la ruta users/$(request.auth.uid)/....
Caché Local: Firestore configurado con persistentLocalCache() para soporte offline completo en la cocina.
4.4. Dinámica de Interfaz y Estado
Búsqueda & Filtro: Evaluación en memoria con AND: title.toLowerCase().includes(term) && matchesActiveChip(recipe).
Chips Especiales: Chip 'Dificultad' evalúa difficulty <= 2. Chip 'Bajo Presupuesto' evalúa budget === 'Bajo'.
Favoritos: Modificación reactiva en tiempo real; badge en barra de navegación activo solo si el total de favoritos es mayor a cero.
Home: Consulta de recetas con mayor número de vistas (views desc). Vista individual incrementa views con increment(1).
Temas: Persistencia del tema seleccionado en localStorage bajo recetas_perfectas_theme e inyección en data-theme del elemento raíz (vanilla, sage, ocean, rose).
5. Puntos Críticos y Mitigaciones
Riesgo / Punto Ciego
Mitigación Acordada
Saturación de cuota de Storage por fotos pesadas de móvil
Compresión forzada en el cliente a máx 1280px y calidad 80% antes de la subida.
Incompatibilidad de la cámara al depurar en navegador local
Uso de @ionic/pwa-elements en main.tsx para habilitar modal web interactivo automático.
Pérdida de señal o Wi-Fi en la cocina
Activación de persistentLocalCache de Firestore para lectura y edición offline instantánea.
Vulnerabilidad de datos en base de datos en la nube
Reglas estrictas de Firestore y Storage ligadas al request.auth.uid del usuario.
Estado: APROBADO por el usuario.