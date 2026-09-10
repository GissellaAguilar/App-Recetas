import type { Recipe } from '../types/recipe';
import { INITIAL_RECIPES } from './seedData';
import { normalizeRecipeForSave } from './recipeLogic';
import { db, isFirebaseConfigured } from './firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  increment 
} from 'firebase/firestore';

const STORAGE_KEY = 'recetas_perfectas_data';

type Listener = () => void;
const listeners: Set<Listener> = new Set();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

/**
 * Carga inicial de recetas desde localStorage o datos semilla
 */
function loadLocalRecipes(): Recipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RECIPES));
      return INITIAL_RECIPES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RECIPES));
    return INITIAL_RECIPES;
  } catch (err) {
    console.warn('Error al leer de localStorage, usando datos semilla:', err);
    return INITIAL_RECIPES;
  }
}

let inMemoryRecipes: Recipe[] = loadLocalRecipes();

function persistLocalRecipes(recipes: Recipe[]) {
  inMemoryRecipes = recipes;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  } catch (err) {
    console.error('Error al guardar en localStorage:', err);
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
   * Obtiene una receta por su id
   */
  getById(id: string): Recipe | undefined {
    return inMemoryRecipes.find(r => String(r.id) === String(id));
  },

  /**
   * Obtiene el conteo en tiempo real de recetas favoritas
   */
  getFavoritesCount(): number {
    return inMemoryRecipes.filter(r => r.isFavorite).length;
  },

  /**
   * Alterna el estado de favorito de una receta (Regla 3.3.1)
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
   * Incrementa el contador de vistas al abrir el detalle (Regla 3.1 & 4.4)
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

    let updatedList: Recipe[];
    if (existing) {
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
        await setDoc(recipeRef, normalized, { merge: true });
      } catch (err) {
        console.warn('Sync Firebase save error:', err);
      }
    }

    return normalized;
  },

  /**
   * Elimina una receta del catálogo
   */
  async delete(id: string): Promise<boolean> {
    const updated = inMemoryRecipes.filter(r => String(r.id) !== String(id));
    persistLocalRecipes(updated);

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
   * Carga / sincroniza desde Firestore si está disponible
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
          persistLocalRecipes(cloudRecipes);
        }
      }
    } catch (err) {
      console.warn('No se pudo sincronizar con Firestore, operando con caché local:', err);
    }
  }
};
