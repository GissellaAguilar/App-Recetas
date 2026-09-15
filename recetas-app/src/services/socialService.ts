import type { UserProfile, RecipeRatingRecord } from '../types/recipe';
import { recipeRepository } from './recipeRepository';
import { authService } from './authService';

const FOLLOWING_STORAGE_KEY = 'recetas_perfectas_following';
const SAVED_RECIPES_STORAGE_KEY = 'recetas_perfectas_saved_recipes';
const RATINGS_STORAGE_KEY = 'recetas_perfectas_ratings';

// Perfiles semilla de otros cocineros de la comunidad
export const COMMUNITY_CHEFS: UserProfile[] = [
  {
    uid: 'chef-mario',
    displayName: 'Chef Mario Rossi',
    email: 'mario.rossi@cucina.it',
    photoURL: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&h=200&q=80',
    bio: 'Chef italiano especializado en pastas frescas, risottos y repostería clásica europea.',
    isProfilePrivate: false,
    defaultRecipePublic: true,
    followersCount: 1240,
    followingCount: 89,
    createdAt: '2023-05-10'
  },
  {
    uid: 'chef-sofia',
    displayName: 'Chef Sofía Repostería',
    email: 'sofia@pasteleria.com',
    photoURL: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=200&h=200&q=80',
    bio: 'Maestra pastelera. Especialista en tortas húmedas, ganaches y masas aireadas.',
    isProfilePrivate: false,
    defaultRecipePublic: true,
    followersCount: 980,
    followingCount: 110,
    createdAt: '2023-07-14'
  },
  {
    uid: 'chef-carlos',
    displayName: 'Chef Carlos Verde',
    email: 'carlos@greenkitchen.com',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
    bio: 'Cocinero vegano y nutricionista. Recetas frescas, sustentables y llenas de color.',
    isProfilePrivate: false,
    defaultRecipePublic: true,
    followersCount: 750,
    followingCount: 65,
    createdAt: '2023-09-02'
  }
];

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
    return loadJson<string[]>(FOLLOWING_STORAGE_KEY, ['chef-mario']);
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
    return loadJson<string[]>(SAVED_RECIPES_STORAGE_KEY, ['receta-torta-chocolate']);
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

  // --- COCINEROS DE LA COMUNIDAD ---
  getCommunityChefs(): UserProfile[] {
    return [...COMMUNITY_CHEFS];
  },

  getChefById(uid: string): UserProfile | undefined {
    if (uid === authService.getCurrentUser().uid) {
      return authService.getCurrentUser();
    }
    return COMMUNITY_CHEFS.find(c => c.uid === uid);
  }
};
