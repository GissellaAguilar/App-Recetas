import type { ShoppingListItem, Recipe } from '../types/recipe';

const STORAGE_KEY = 'recetas_perfectas_shopping_list';

type Listener = () => void;
const listeners: Set<Listener> = new Set();

function notify() {
  listeners.forEach(fn => fn());
}

function loadItems(): ShoppingListItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.warn('Error al cargar lista de compras:', err);
    return [];
  }
}

let inMemoryItems: ShoppingListItem[] = loadItems();

function persist(items: ShoppingListItem[]) {
  inMemoryItems = items;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error('Error al guardar lista de compras:', err);
  }
  notify();
}

export const shoppingListService = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getItems(): ShoppingListItem[] {
    return [...inMemoryItems];
  },

  addItem(name: string, amount: string = '', recipeTitle?: string): ShoppingListItem {
    const newItem: ShoppingListItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim(),
      amount: amount.trim(),
      recipeTitle,
      checked: false,
      createdAt: new Date().toISOString()
    };
    persist([newItem, ...inMemoryItems]);
    return newItem;
  },

  addIngredientsFromRecipe(recipe: Recipe): number {
    const newItems: ShoppingListItem[] = [];
    recipe.ingredientLists.forEach(list => {
      list.items.forEach(it => {
        if (it.name && it.name.trim()) {
          newItems.push({
            id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            name: it.name.trim(),
            amount: it.amount || '',
            recipeTitle: recipe.title,
            checked: false,
            createdAt: new Date().toISOString()
          });
        }
      });
    });

    if (newItems.length > 0) {
      persist([...newItems, ...inMemoryItems]);
    }
    return newItems.length;
  },

  toggleChecked(id: string): void {
    const updated = inMemoryItems.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    persist(updated);
  },

  removeItem(id: string): void {
    persist(inMemoryItems.filter(item => item.id !== id));
  },

  clearCompleted(): void {
    persist(inMemoryItems.filter(item => !item.checked));
  },

  clearAll(): void {
    persist([]);
  }
};
