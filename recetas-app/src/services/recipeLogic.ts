import type { Recipe, Category, BudgetLevel } from '../types/recipe';

/**
 * Formatea la fecha de hoy en formato ISO YYYY-MM-DD
 */
export function getTodayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Regla de Negocio 3.1.3: Asignación Automática de Tags
 * - El arreglo tags incluye siempre la category.
 * - Si budget === "Bajo", se incorpora automáticamente la etiqueta "Bajo Presupuesto".
 */
export function computeRecipeTags(category: Category, budget?: BudgetLevel, customTags: string[] = []): string[] {
  const tagsSet = new Set<string>();

  if (category) {
    tagsSet.add(category);
  }

  if (budget === 'Bajo') {
    tagsSet.add('Bajo Presupuesto');
  }

  // Conservar tags adicionales si existían
  customTags.forEach(tag => {
    if (tag.trim()) {
      tagsSet.add(tag.trim());
    }
  });

  return Array.from(tagsSet);
}

/**
 * Regla de Negocio 3.1.1: Validación de Título
 */
export function validateRecipeTitle(title: string): boolean {
  return typeof title === 'string' && title.trim().length > 0;
}

/**
 * Regla de Negocio 3.2: Búsqueda y Filtrado con Conjunción (AND)
 * 1. Búsqueda textual: substring case-insensitive sobre el título.
 * 2. Chip activo:
 *    - 'Dificultad': difficulty <= 2
 *    - 'Bajo Presupuesto': budget === 'Bajo'
 *    - Categoría: category === tag o tags.includes(tag)
 */
export function matchesChipFilter(recipe: Recipe, activeChip: string | null): boolean {
  if (!activeChip) return true;

  if (activeChip === 'Dificultad') {
    return (recipe.difficulty ?? 0) <= 2;
  }

  if (activeChip === 'Bajo Presupuesto') {
    return recipe.budget === 'Bajo';
  }

  // Comprobar coincidencia con categoría o tags
  if (recipe.category === activeChip) return true;
  if (recipe.tags && recipe.tags.some(t => t.toLowerCase() === activeChip.toLowerCase())) {
    return true;
  }

  return false;
}

export function filterRecipes(recipes: Recipe[], searchTerm: string, activeChip: string | null): Recipe[] {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  return recipes.filter(recipe => {
    // Coincidencia de texto en el título
    const matchesSearch = normalizedSearch === '' || 
      recipe.title.toLowerCase().includes(normalizedSearch);

    // Coincidencia con el chip activo
    const matchesChip = matchesChipFilter(recipe, activeChip);

    // Conjunción lógica AND
    return matchesSearch && matchesChip;
  });
}

/**
 * Helper para preparar/normalizar una receta antes de guardar
 */
export function normalizeRecipeForSave(
  input: Partial<Recipe>,
  existingRecipe?: Recipe
): Recipe {
  const now = getTodayDateString();
  const category = input.category || 'Otro';
  const budget = input.budget;
  const tags = computeRecipeTags(category, budget, input.tags || []);

  if (existingRecipe) {
    return {
      ...existingRecipe,
      ...input,
      title: (input.title || existingRecipe.title).trim(),
      category,
      budget,
      tags,
      updatedAt: now,
    };
  }

  return {
    id: input.id || `receta-${Date.now()}`,
    userId: input.userId || 'usuario-local',
    authorId: input.authorId || input.userId || 'usuario-local',
    authorName: input.authorName || 'Tú (Chef)',
    authorPhotoURL: input.authorPhotoURL || '',
    isPublic: input.isPublic ?? true,
    isDraft: input.isDraft ?? false,
    sourceUrl: input.sourceUrl || '',
    title: (input.title || '').trim(),
    imageUrl: input.imageUrl || '',
    imageStoragePath: input.imageStoragePath || '',
    prepTime: input.prepTime || '00:15',
    servings: input.servings || '2',
    budget: budget || 'Medio',
    rating: input.rating || 5,
    ratingAverage: input.ratingAverage ?? 5.0,
    ratingsCount: input.ratingsCount ?? 0,
    savedCount: input.savedCount ?? 0,
    difficulty: input.difficulty || 2,
    category,
    tags,
    isFavorite: false,
    views: 0,
    ingredientLists: input.ingredientLists && input.ingredientLists.length > 0 
      ? input.ingredientLists 
      : [{ portionName: 'Ingredientes principales', items: [] }],
    instructions: input.instructions || [],
    chefNotes: input.chefNotes || '',
    createdAt: now,
    updatedAt: now,
  };
}
