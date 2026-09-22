import type { UserProfile, RecipeRatingRecord } from '../types/recipe';
import { recipeRepository } from './recipeRepository';
import { authService } from './authService';
import { db, isFirebaseConfigured } from './firebase';
import { collection, doc, getDocs, updateDoc, increment } from 'firebase/firestore';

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

const CHEFS_CACHE_KEY = 'recetas_perfectas_chefs_cache';
let communityChefsCache: UserProfile[] = loadJson<UserProfile[]>(CHEFS_CACHE_KEY, []);
let hasInitiatedSync = false;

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

  async toggleFollowChef(authorId: string): Promise<boolean> {
    const currentUser = authService.getCurrentUser();
    if (!authorId || authorId === currentUser.uid || authorId === 'usuario-local') {
      return false;
    }

    let list = this.getFollowingList();
    const isNowFollowing = !list.includes(authorId);
    if (isNowFollowing) {
      list.push(authorId);
    } else {
      list = list.filter(id => id !== authorId);
    }
    saveJson(FOLLOWING_STORAGE_KEY, list);

    // Actualizar followersCount local en caché
    communityChefsCache = communityChefsCache.map(chef => {
      if (chef.uid === authorId) {
        const delta = isNowFollowing ? 1 : -1;
        return {
          ...chef,
          followersCount: Math.max(0, (chef.followersCount || 0) + delta)
        };
      }
      return chef;
    });
    saveJson(CHEFS_CACHE_KEY, communityChefsCache);

    // Actualizar followingCount en usuario local
    const currentFollowingCount = list.length;
    authService.updateProfile({ followingCount: currentFollowingCount });

    // Sincronizar en Firestore
    if (isFirebaseConfigured && db) {
      try {
        const delta = isNowFollowing ? 1 : -1;
        const targetChefRef = doc(db, 'users', authorId);
        await updateDoc(targetChefRef, {
          followersCount: increment(delta)
        });

        if (currentUser.uid && currentUser.uid !== 'usuario-local') {
          const myRef = doc(db, 'users', currentUser.uid);
          await updateDoc(myRef, {
            followingCount: increment(delta)
          });
        }
      } catch (err) {
        console.warn('Error sincronizando follow en Firestore:', err);
      }
    }

    notifyListeners();
    return isNowFollowing;
  },

  toggleFollow(authorId: string): boolean {
    this.toggleFollowChef(authorId);
    return this.isFollowing(authorId);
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

  // --- COCINEROS DE LA COMUNIDAD (Desde Firestore y recetas reales, excluyendo al usuario actual) ---
  getCommunityChefs(): UserProfile[] {
    const currentUser = authService.getCurrentUser();
    if (!hasInitiatedSync) {
      hasInitiatedSync = true;
      this.syncCommunityChefs();
    }

    const authorsMap = new Map<string, UserProfile>();

    // 1. Incorporar chefs reales de Firestore en caché (excluyendo al usuario actual y simulated)
    communityChefsCache.forEach(u => {
      if (u.uid && u.uid !== 'usuario-local' && u.uid !== currentUser.uid && !SIMULATED_CHEFS.has(u.uid)) {
        authorsMap.set(u.uid, u);
      }
    });

    // 2. Incorporar autores de recetas públicas locales (sin duplicar y sin incluir al usuario actual)
    const publicRecipes = recipeRepository.getPublicRecipes();
    publicRecipes.forEach(r => {
      if (r.authorId && r.authorId !== 'usuario-local' && r.authorId !== currentUser.uid && !SIMULATED_CHEFS.has(r.authorId)) {
        if (!authorsMap.has(r.authorId)) {
          authorsMap.set(r.authorId, {
            uid: r.authorId,
            displayName: r.authorName || 'Chef de la Comunidad',
            photoURL: r.authorPhotoURL || '',
            bio: '',
            followersCount: 0,
            followingCount: 0,
            createdAt: r.createdAt || new Date().toISOString().split('T')[0]
          });
        } else {
          // Si el chef no tenía foto pero la receta sí la tiene, enriquecer
          const existing = authorsMap.get(r.authorId)!;
          if (!existing.photoURL && r.authorPhotoURL) {
            existing.photoURL = r.authorPhotoURL;
          }
        }
      }
    });

    return Array.from(authorsMap.values());
  },

  async syncCommunityChefs(): Promise<UserProfile[]> {
    if (!isFirebaseConfigured || !db) return this.getCommunityChefs();

    try {
      const snap = await getDocs(collection(db, 'users'));
      const freshChefs: UserProfile[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (d.id && !SIMULATED_CHEFS.has(d.id)) {
          freshChefs.push({
            uid: d.id,
            displayName: data.displayName || data.email?.split('@')[0] || 'Chef',
            photoURL: data.photoURL || '',
            bio: data.bio || '',
            followersCount: data.followersCount || 0,
            followingCount: data.followingCount || 0,
            createdAt: data.createdAt || new Date().toISOString().split('T')[0]
          });
        }
      });

      if (freshChefs.length > 0) {
        communityChefsCache = freshChefs;
        saveJson(CHEFS_CACHE_KEY, communityChefsCache);
        notifyListeners();
      }
    } catch (err) {
      console.warn('Error sincronizando chefs de Firestore:', err);
    }
    return this.getCommunityChefs();
  },

  getChefById(uid: string): UserProfile | undefined {
    const currentUser = authService.getCurrentUser();
    if (uid === currentUser.uid) {
      return currentUser;
    }
    const found = communityChefsCache.find(c => c.uid === uid);
    if (found) return found;

    // Buscar en autores de recetas
    const allRecipes = recipeRepository.getAll();
    const recipeWithAuthor = allRecipes.find(r => r.authorId === uid || r.userId === uid);
    if (recipeWithAuthor) {
      return {
        uid,
        displayName: recipeWithAuthor.authorName || 'Chef de la Comunidad',
        photoURL: recipeWithAuthor.authorPhotoURL || '',
        bio: 'Cocinero de la comunidad de Recetas Perfectas.',
        followersCount: 0,
        followingCount: 0,
        createdAt: recipeWithAuthor.createdAt || new Date().toISOString().split('T')[0]
      };
    }
    return undefined;
  }
};
