export type Category = 
  | 'Vegetariano' 
  | 'Vegano' 
  | 'Carnes' 
  | 'Repostería' 
  | 'Cócteles' 
  | 'Otro';

export type RecipeCategory = Category;

export type BudgetLevel = 'Bajo' | 'Medio' | 'Alto';

export interface IngredientItem {
  id?: string;
  name: string;
  amount: string; // Número o texto de cantidad
  unit?: string;   // ej: "g", "kg", "ml", "l", "taza", "cda", "cdta", "unidad", "al gusto"
}

export interface IngredientList {
  id?: string;
  portionName: string; // Ej: "Para 2 personas", "Masa", "Relleno"
  items: IngredientItem[];
}

export interface Recipe {
  id: string;
  userId?: string;          // ID del propietario/creador
  authorId: string;         // ID del autor culinario (V2)
  authorName: string;       // Nombre público del autor (V2)
  authorPhotoURL?: string;  // Avatar del autor (V2)
  isPublic: boolean;        // Visibilidad pública comunitaria (V2)
  isDraft?: boolean;        // Si está guardado como borrador (V2)
  sourceUrl?: string;       // Enlace a la fuente original de la receta (V2)
  title: string;
  imageUrl?: string;
  imageStoragePath?: string;
  prepTime?: string;        // Formato reloj digital, ej: "1:20" o "0:45"
  servings?: string;        // Formato numérico, ej: "4"
  budget?: BudgetLevel;
  rating?: number;          // Calificación personal del autor (1-5)
  ratingAverage: number;    // Promedio de calificación comunitaria (V2)
  ratingsCount: number;     // Cantidad total de calificaciones comunitarias (V2)
  difficulty?: number;      // 1-5
  category: Category;
  tags: string[];           // Tags automáticos (incluye categoría y 'Bajo Presupuesto')
  isFavorite: boolean;      // Favorita local
  savedCount: number;       // Cantidad de veces que otros usuarios guardaron esta receta (V2)
  views: number;            // Contador de visualizaciones
  ingredientLists: IngredientList[];
  instructions: string[];
  chefNotes?: string;
  createdAt: string;        // YYYY-MM-DD
  updatedAt: string;        // YYYY-MM-DD
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  bio?: string;
  isProfilePrivate?: boolean;
  defaultRecipePublic?: boolean;
  followersCount: number;
  followingCount: number;
  createdAt?: string;
  hasCompletedTutorial?: boolean;
  isNewUser?: boolean;
}

export interface ShoppingListItem {
  id: string;
  recipeId?: string;
  recipeTitle?: string;
  name: string;
  amount: string;
  unit?: string;
  checked: boolean;
  createdAt?: string;
}

export type SearchScope = 'all' | 'my' | 'my_recipes' | 'saved' | 'profiles' | 'community';

export interface FilterOptions {
  scope?: SearchScope;
  category?: Category | 'Todas' | null;
  difficulty?: number | null;
  budget?: BudgetLevel | null;
  prepTimeRange?: 'all' | 'under_30' | 'under_60' | 'over_60' | null;
  maxPrepTimeMinutes?: number | null; // 30, 60, o más
  minRating?: number | null;          // 1 a 5 estrellas comunitarias
}

export interface RecipeRatingRecord {
  recipeId: string;
  userId: string;
  rating: number;
  createdAt: string;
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
