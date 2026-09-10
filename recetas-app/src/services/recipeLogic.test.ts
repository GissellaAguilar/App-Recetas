import test from 'node:test';
import assert from 'node:assert/strict';
import { 
  validateRecipeTitle, 
  computeRecipeTags, 
  matchesChipFilter, 
  filterRecipes,
  normalizeRecipeForSave 
} from './recipeLogic.ts';
import type { Recipe } from '../types/recipe.ts';

test('Regla 3.1.1: Validación de Título', () => {
  assert.equal(validateRecipeTitle(''), false);
  assert.equal(validateRecipeTitle('    '), false);
  assert.equal(validateRecipeTitle('Pasta Carbonara'), true);
});

test('Regla 3.1.3: Asignación Automática de Tags', () => {
  // Sin presupuesto bajo: solo categoría
  const tagsNormal = computeRecipeTags('Carnes', 'Medio');
  assert.deepEqual(tagsNormal, ['Carnes']);

  // Con presupuesto bajo: categoría + 'Bajo Presupuesto'
  const tagsBajo = computeRecipeTags('Vegano', 'Bajo');
  assert.ok(tagsBajo.includes('Vegano'));
  assert.ok(tagsBajo.includes('Bajo Presupuesto'));
});

test('Regla 3.2: Filtrado por Chips especiales y categorías', () => {
  const dummyRecipe: Recipe = {
    id: '1',
    title: 'Ensalada Verde',
    category: 'Vegano',
    budget: 'Bajo',
    difficulty: 1,
    rating: 5,
    tags: ['Vegano', 'Bajo Presupuesto'],
    isFavorite: false,
    views: 10,
    ingredientLists: [],
    instructions: [],
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01'
  };

  const dummyComplexRecipe: Recipe = {
    id: '2',
    title: 'Asado Criollo',
    category: 'Carnes',
    budget: 'Alto',
    difficulty: 4,
    rating: 5,
    tags: ['Carnes'],
    isFavorite: true,
    views: 20,
    ingredientLists: [],
    instructions: [],
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01'
  };

  // Chip Dificultad (difficulty <= 2)
  assert.equal(matchesChipFilter(dummyRecipe, 'Dificultad'), true);
  assert.equal(matchesChipFilter(dummyComplexRecipe, 'Dificultad'), false);

  // Chip Bajo Presupuesto (budget === 'Bajo')
  assert.equal(matchesChipFilter(dummyRecipe, 'Bajo Presupuesto'), true);
  assert.equal(matchesChipFilter(dummyComplexRecipe, 'Bajo Presupuesto'), false);

  // Chip Categoría
  assert.equal(matchesChipFilter(dummyRecipe, 'Vegano'), true);
  assert.equal(matchesChipFilter(dummyRecipe, 'Carnes'), false);
});

test('Regla 3.2.3: Conjunción AND entre búsqueda de texto y chip', () => {
  const catalog: Recipe[] = [
    {
      id: '1',
      title: 'Tarta de Manzana Casera',
      category: 'Repostería',
      budget: 'Bajo',
      difficulty: 1,
      rating: 5,
      tags: ['Repostería', 'Bajo Presupuesto'],
      isFavorite: false,
      views: 0,
      ingredientLists: [],
      instructions: [],
      createdAt: '2023-01-01',
      updatedAt: '2023-01-01'
    },
    {
      id: '2',
      title: 'Tarta de Chocolate Belga',
      category: 'Repostería',
      budget: 'Alto',
      difficulty: 4,
      rating: 5,
      tags: ['Repostería'],
      isFavorite: false,
      views: 0,
      ingredientLists: [],
      instructions: [],
      createdAt: '2023-01-01',
      updatedAt: '2023-01-01'
    }
  ];

  // Buscar "tarta" sin chip: devuelve ambas
  assert.equal(filterRecipes(catalog, 'tarta', null).length, 2);

  // Buscar "tarta" + Chip 'Bajo Presupuesto': solo la de manzana
  const resBajo = filterRecipes(catalog, 'tarta', 'Bajo Presupuesto');
  assert.equal(resBajo.length, 1);
  assert.equal(resBajo[0].id, '1');

  // Buscar "manzana" + Chip 'Alto' o dificultad alta: 0 resultados
  assert.equal(filterRecipes(catalog, 'manzana', 'Dificultad').length, 1);
});

test('Normalización de nueva receta al guardar', () => {
  const newRec = normalizeRecipeForSave({
    title: 'Receta Test',
    category: 'Vegetariano',
    budget: 'Bajo'
  });

  assert.ok(newRec.id.startsWith('receta-'));
  assert.ok(newRec.tags.includes('Vegetariano'));
  assert.ok(newRec.tags.includes('Bajo Presupuesto'));
  assert.equal(newRec.isFavorite, false);
  assert.equal(newRec.views, 0);
});
