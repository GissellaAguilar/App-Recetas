# Documento de Lógica de Negocio y Dominio: Recetas Perfectas

## 1. Visión General del Negocio y Propósito
**Recetas Perfectas** es un recetario culinario digital interactivo. Permite a los usuarios explorar, buscar, filtrar, crear, editar y categorizar recetas de cocina, gestionar recetas favoritas y personalizar temas visuales, con una arquitectura lista para funcionar tanto en cliente (offline / `localStorage`) como conectada a un backend REST (Spring Boot + Cloud SQL / Firebase).

---

## 2. Modelo de Dominio de Datos (Schema)

### 2.1. Entidad Principal: `Recipe`
| Campo | Tipo | Requerido | Descripción / Regla |
| :--- | :--- | :--- | :--- |
| `id` | `String` / `Long` | Sí | Identificador único (`receta-<timestamp>` en frontend, `IDENTITY` en BD relacional). |
| `title` | `String` | Sí | Nombre de la receta. Obligatorio, no puede ser una cadena vacía. |
| `imageUrl` | `String` (URL) | No (opcional) | Enlace a la imagen del plato. Soporta URLs externas o presets predefinidos. |
| `prepTime` | `String` | No | Tiempo estimado de preparación y/o cocción (ej. `"15 min / 10 min"` o `"30 min"`). |
| `servings` | `String` | No | Número o descripción de porciones (ej. `"4"`, `"2 per."`, `"1 copa"`). |
| `budget` | `Enum / String` | No | Nivel de coste. Valores permitidos: `'Bajo'`, `'Medio'`, `'Alto'`. |
| `rating` | `Integer` | No | Calificación del autor/comunidad. Rango entero de `1` a `5`. |
| `difficulty` | `Integer` | No | Nivel de complejidad culinaria. Rango entero de `1` a `5` (1 = muy fácil, 5 = chef experto). |
| `category` | `Enum / String` | Sí | Categoría principal. Valores permitidos: `'Vegetariano'`, `'Vegano'`, `'Carnes'`, `'Repostería'`, `'Cócteles'`, `'Otro'`. |
| `tags` | `Array<String>` | No | Etiquetas de indexación rápida. Se infieren automáticamente de la categoría y del presupuesto (`'Bajo Presupuesto'`). |
| `isFavorite` | `Boolean` | Sí | Indica si el usuario actual marcó la receta como favorita (Default: `false`). |
| `views` | `Integer` | No | Contador acumulativo de visualizaciones (opcional/analítica). |
| `ingredientLists` | `Array<IngredientList>` | Sí | Colección de listas de ingredientes agrupadas por porción o variante. |
| `instructions` | `Array<String>` | Sí | Pasos secuenciales y ordenados de preparación. |
| `chefNotes` | `String` (Texto libre) | No | Consejos, trucos culinarios, advertencias de cocción o sustitutos de ingredientes. |
| `createdAt` | `String` (ISO Date: `YYYY-MM-DD`) | Sí | Fecha de creación del registro. |
| `updatedAt` | `String` (ISO Date: `YYYY-MM-DD`) | Sí | Fecha de última edición. |

### 2.2. Sub-Entidades: `IngredientList` y `IngredientItem`
Permiten definir variantes de ingredientes (por ejemplo: lista para 2 personas vs. lista para 4 personas, o masa vs. relleno):
- **`IngredientList`**:
  - `portionName`: `String` (ej. `"Para 2 personas"`, `"Molde de 22cm"`, `"Ingredientes principales"`).
  - `items`: `Array<IngredientItem>`.
- **`IngredientItem`**:
  - `name`: `String` (Nombre del ingrediente, ej. `"Espaguetis"`).
  - `amount`: `String` (Cantidad con unidad de medida, ej. `"200g"`, `"3 unidades"`, `"al gusto"`).

---

## 3. Reglas de Negocio (Business Rules)

### 3.1. Creación y Modificación de Recetas
1. **Validación de Título**: No se permite crear ni actualizar recetas con el campo `title` en blanco o compuesto únicamente de espacios en blanco.
2. **Generación de ID y Fechas**:
   - Al crear: Si no viene asignado por la base de datos, se genera `id = "receta-" + Date.now()`, `createdAt = today`, `updatedAt = today`, `isFavorite = false`.
   - Al actualizar: Se conserva el `id` y `createdAt` original; se actualiza `updatedAt = today`.
3. **Asignación Automática de Tags**:
   - El arreglo `tags` incluye siempre la `category`.
   - Si `budget === "Bajo"`, se incorpora automáticamente la etiqueta `"Bajo Presupuesto"` a los `tags`.

### 3.2. Búsqueda y Filtrado
1. **Búsqueda textual**: Realiza coincidencia parcial (substring) insensible a mayúsculas/minúsculas (`toLowerCase()`) sobre el título de la receta.
2. **Filtrado por Chips (Selección mutuamente excluyente / toggleable)**:
   - Al seleccionar una etiqueta ya activa, se deselecciona (vuelve a mostrar todas).
   - **Regla especial `'Dificultad'`**: Filtra recetas de baja dificultad (`difficulty <= 2`).
   - **Regla especial `'Bajo Presupuesto'`**: Filtra recetas con `budget === 'Bajo'`.
   - **Regla de Categorías**: Coincide si `recipe.category === tag` o si `recipe.tags.includes(tag)`.
3. **Conjunción**: La búsqueda por texto y el chip de filtrado activo operan con operador lógico `AND`.

### 3.3. Gestión de Favoritos
1. **Toggle de Favorito**: Una receta puede alternar su estado `isFavorite` entre `true` y `false` en cualquier momento desde la vista general, la vista de favoritos o la tarjeta.
2. **Contador Global**: El badge en la barra de navegación refleja en tiempo real la cantidad total de recetas con `isFavorite === true`. Si el conteo es 0, no se muestra el badge numérico.
3. **Pestaña de Favoritas**: Muestra exclusivamente el subconjunto de recetas con `isFavorite === true`. Si la lista queda vacía, presenta un estado visual guiado (*empty state*).

### 3.4. Dinámica de Ingredientes y Pasos en el Formulario
1. **Listas de Ingredientes Multi-porción**: El usuario puede añadir múltiples listas de ingredientes y especificar el nombre de la porción para cada una.
2. **Instrucciones Ordenadas**: Cada paso es una cadena de texto dentro de una lista indexada (base 1). Se pueden agregar o eliminar pasos dinámicamente; al eliminar un paso intermedio, los números de los pasos subsecuentes se reindexan automáticamente.

---

## 4. Persistencia y Contratos de Integración

### 4.1. Persistencia Local (Cliente)
- Llave `recetas_perfectas_data`: Almacena el arreglo serializado de recetas (`JSON.stringify(recipes)`). Al arrancar, si la llave no existe, se cargan las recetas iniciales semilla (`INITIAL_RECIPES`).
- Llave `recetas_perfectas_theme`: Almacena el tema visual seleccionado (`'vanilla'`, `'sage'`, `'ocean'`, `'rose'`), aplicado globalmente en el atributo HTML `data-theme`.

### 4.2. API REST (Backend Spring Boot)
| Método | Endpoint | Entrada | Respuesta | Lógica |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/recipes` | Ninguna | `200 OK` (Array de `Recipe`) | Devuelve el catálogo completo. |
| `GET` | `/api/recipes/{id}` | Parámetro `id` | `200 OK` (`Recipe`) / `404 Not Found` | Obtiene el detalle de una receta por su identificador. |
| `POST` | `/api/recipes` | Objeto `Recipe` | `201 Created` / `200 OK` (`Recipe`) | Asigna fecha actual a `createdAt` y `updatedAt`, persiste y devuelve la entidad creada. |
| `PUT` | `/api/recipes/{id}` | Parámetro `id` + Objeto `Recipe` | `200 OK` (`Recipe`) / `404 Not Found` | Actualiza todos los campos editables, actualiza `updatedAt` y persiste los cambios. |
| `DELETE` | `/api/recipes/{id}` | Parámetro `id` | `204 No Content` / `404 Not Found` | Elimina la receta de la base de datos si existe. |

---

## 5. Especificación TypeScript / Interfaces

```typescript
export type Category = 
  | 'Vegetariano' 
  | 'Vegano' 
  | 'Carnes' 
  | 'Repostería' 
  | 'Cócteles' 
  | 'Otro';

export type BudgetLevel = 'Bajo' | 'Medio' | 'Alto';

export interface IngredientItem {
  name: string;
  amount: string;
}

export interface IngredientList {
  portionName: string; // Ej: "Para 2 personas" o "Molde de 22cm"
  items: IngredientItem[];
}

export interface Recipe {
  id: string | number;
  title: string;
  imageUrl?: string;
  prepTime?: string;
  servings?: string;
  budget?: BudgetLevel;
  rating?: number; // 1 a 5
  difficulty?: number; // 1 a 5
  category: Category;
  tags?: string[];
  isFavorite: boolean;
  views?: number;
  ingredientLists: IngredientList[];
  instructions: string[];
  chefNotes?: string;
  createdAt: string; // Formato ISO: YYYY-MM-DD
  updatedAt: string; // Formato ISO: YYYY-MM-DD
}
```

---

## 6. Prompt de Inyección para Otros Modelos de IA

```markdown
Eres un asistente experto y motor de lógica de negocio para la aplicación "Recetas Perfectas".
Debes operar bajo el siguiente modelo de dominio y reglas de negocio:
- Categorías permitidas: Vegetariano, Vegano, Carnes, Repostería, Cócteles, Otro.
- Presupuestos: Bajo, Medio, Alto.
- Rango de dificultad y calificación: 1 al 5.
- Estructura de ingredientes: Agrupados en listas por porciones con su respectivo 'portionName' e items con 'name' y 'amount'.
- Instrucciones: Lista ordenada de pasos.
- Notas del chef: Texto opcional con advertencias culinarias o sustitutos.
- Regla de tags: Toda receta con presupuesto 'Bajo' debe incluir la etiqueta 'Bajo Presupuesto'.
- Búsqueda por dificultad baja: Corresponde a dificultad <= 2.
Asegúrate de que cualquier generación o consulta de datos respete estrictamente esta especificación.
```
