import type { Recipe } from '../types/recipe';

/**
 * Catálogo inicial vacío: la aplicación operará exclusivamente con recetas reales
 * creadas por los usuarios y sincronizadas en la nube mediante Firestore.
 */
export const INITIAL_RECIPES: Recipe[] = [];
