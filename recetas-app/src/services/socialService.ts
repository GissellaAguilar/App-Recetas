import type { UserProfile, RecipeRatingRecord } from '../types/recipe';
import { recipeRepository } from './recipeRepository';
import { authService } from './authService';

const FOLLOWING_STORAGE_KEY = 'recetas_perfectas_following';
const SAVED_RECIPES_STORAGE_KEY = 'recetas_perfectas_saved_recipes';
const RATINGS_STORAGE_KEY = 'recetas_perfectas_ratings';

const SIMULATED_CHEFS = new Set([
  'chef-mario',
  'chef-sofia',
  'chef-carlos',
  'chef-marco',
  'chef-valeria'
]);

const SIMULATED_SAVED = new Set([
  'receta-pasta-carbonara',
  'receta-torta-chocolate',
  'receta-ensalada-quinoa',
  'receta-risotto-champinones',
  'receta-mojito-clasico'
]);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn(`Error al leer ${key} de localStorage:`, e);
  }
  return fallback;
}

function saveJson<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.error(`Error al guardar ${key} en localStorage:`, e);
  }
}

type SocialListener = () => void;
const listeners: Set<SocialListener> = new Set();
function notifyListeners() {
  listeners.forEach(fn => fn());
}

export const socialService = {
  subscribe(listener: SocialListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  // --- SEGUIR / DEJAR DE SEGUIR ---
  getFollowingList(): string[] {
    const list = loadJson<string[]>(FOLLOWING_STORAGE_KEY, []);
    const cleanList = list.filter(id => !SIMULATED_CHEFS.has(id));
    if (cleanList.length !== list.length) {
      saveJson(FOLLOWING_STORAGE_KEY, cleanList);
    }
    return cleanList;
  },

  getFollowingChefIds(): string[] {
    return this.getFollowingList();
  },

  isFollowing(authorId: string): boolean {
    const list = this.getFollowingList();
    return list.includes(authorId);
  },

  toggleFollow(authorId: string): boolean {
    let list = this.getFollowingList();
    const isNowFollowing = !list.includes(authorId);
    if (isNowFollowing) {
      list.push(authorId);
    } else {
      list = list.filter(id => id !== authorId);
    }
    saveJson(FOLLOWING_STORAGE_KEY, list);
    notifyListeners();
    return isNowFollowing;
  },

  toggleFollowChef(authorId: string): boolean {
    return this.toggleFollow(authorId);
  },

  // --- RECETAS GUARDADAS (Bookmark de terceros) ---
  getSavedRecipeIds(): string[] {
    const saved = loadJson<string[]>(SAVED_RECIPES_STORAGE_KEY, []);
    const cleanSaved = saved.filter(id => !SIMULATED_SAVED.has(id));
    if (cleanSaved.length !== saved.length) {
      saveJson(SAVED_RECIPES_STORAGE_KEY, cleanSaved);
    }
    return cleanSaved;
  },

  isRecipeSaved(recipeId: string): boolean {
    const saved = this.getSavedRecipeIds();
    return saved.includes(recipeId);
  },

  toggleSaveRecipe(recipeId: string): boolean {
    let saved = this.getSavedRecipeIds();
    const isNowSaved = !saved.includes(recipeId);
    if (isNowSaved) {
      saved.push(recipeId);
    } else {
      saved = saved.filter(id => id !== recipeId);
    }
    saveJson(SAVED_RECIPES_STORAGE_KEY, saved);

    // Actualizar savedCount en la receta
    const recipe = recipeRepository.getById(recipeId);
    if (recipe) {
      const currentSavedCount = recipe.savedCount || 0;
      const newCount = isNowSaved ? currentSavedCount + 1 : Math.max(0, currentSavedCount - 1);
      recipeRepository.save({ ...recipe, savedCount: newCount });
    }

    notifyListeners();
    return isNowSaved;
  },

  // --- CALIFICACIONES COMUNITARIAS ---
  getRatings(): RecipeRatingRecord[] {
    return loadJson<RecipeRatingRecord[]>(RATINGS_STORAGE_KEY, []);
  },

  getUserRatingForRecipe(recipeId: string): number | null {
    const currentUser = authService.getCurrentUser();
    const records = this.getRatings();
    const found = records.find(r => r.recipeId === recipeId && r.userId === currentUser.uid);
    return found ? found.rating : null;
  },

  async rateRecipe(
    recipeId: string,
    ratingValue: number,
    _currentAvg?: number,
    _currentCount?: number
  ): Promise<{ ratingAverage: number; ratingsCount: number; average: number; count: number }> {
    const currentUser = authService.getCurrentUser();
    let records = this.getRatings();
    const existingIndex = records.findIndex(r => r.recipeId === recipeId && r.userId === currentUser.uid);

    if (existingIndex >= 0) {
      records[existingIndex].rating = ratingValue;
    } else {
      records.push({
        recipeId,
        userId: currentUser.uid,
        rating: ratingValue,
        createdAt: new Date().toISOString().split('T')[0]
      });
    }
    saveJson(RATINGS_STORAGE_KEY, records);

    // Calcular promedio atómico
    const recipeRatings = records.filter(r => r.recipeId === recipeId);
    const sum = recipeRatings.reduce((acc, curr) => acc + curr.rating, 0);
    const count = recipeRatings.length;
    const average = count > 0 ? Number((sum / count).toFixed(1)) : ratingValue;

    // Persistir en la receta
    const recipe = recipeRepository.getById(recipeId);
    if (recipe) {
      await recipeRepository.save({
        ...recipe,
        ratingAverage: average,
        ratingsCount: count
      });
    }

    notifyListeners();
    return {
      ratingAverage: average,
      ratingsCount: count,
      average,
      count
    };
  },

  // --- COCINEROS DE LA COMUNIDAD (Dinámicos a partir de recetas públicas reales) ---
  getCommunityChefs(): UserProfile[] {
    const publicRecipes = recipeRepository.getPublicRecipes();
    const authorsMap = new Map<string, UserProfile>();

    publicRecipes.forEach(r => {
      if (r.authorId && r.authorId !== 'usuario-local' && !authorsMap.has(r.authorId)) {
        authorsMap.set(r.authorId, {
          uid: r.authorId,
          displayName: r.authorName || 'Chef',
          photoURL: r.authorPhotoURL || '',
          bio: '',
          followersCount: 0,
          followingCount: 0,
          createdAt: r.createdAt || new Date().toISOString().split('T')[0]
        });
      }
    });

    return Array.from(authorsMap.values());
  },

  getChefById(uid: string): UserProfile | undefined {
    if (uid === authService.getCurrentUser().uid) {
      return authService.getCurrentUser();
    }
    const list = this.getCommunityChefs();
    return list.find(c => c.uid === uid);
  }
};
