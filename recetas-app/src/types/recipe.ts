export type Category = 
  | 'Vegetariano' 
  | 'Vegano' 
  | 'Carnes' 
  | 'Repostería' 
  | 'Cócteles' 
  | 'Otro';

export type BudgetLevel = 'Bajo' | 'Medio' | 'Alto';

export interface IngredientItem {
  id?: string;
  name: string;
  amount: string; // Número (ej: "200") o vacío si es "al gusto"
  unit?: string;   // ej: "g", "kg", "ml", "l", "taza", "cda", "cdta", "unidad", "al gusto"
}

export interface IngredientList {
  id?: string;
  portionName: string; // Ej: "Para 2 personas", "Masa", "Relleno"
  items: IngredientItem[];
}

export interface Recipe {
  id: string;
  userId?: string;
  isPublic?: boolean;
  title: string;
  imageUrl?: string;
  imageStoragePath?: string;
  prepTime?: string; // Formato reloj digital, ej: "1:20" o "0:45"
  servings?: string; // Formato numérico, ej: "4"
  budget?: BudgetLevel;
  rating?: number; // 1-5
  difficulty?: number; // 1-5
  category: Category;
  tags: string[]; // Autocalculado: category y 'Bajo Presupuesto' si budget === 'Bajo'
  isFavorite: boolean;
  views: number;
  ingredientLists: IngredientList[];
  instructions: string[];
  chefNotes?: string;
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
}

export type ThemeName = 'vanilla' | 'sage' | 'ocean' | 'rose';

export interface ThemeOption {
  id: ThemeName;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  gradient: string;
  bgColor: string;
}
