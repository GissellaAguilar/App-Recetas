import type { Recipe } from '../types/recipe';

export const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'receta-pasta-carbonara',
    userId: 'usuario-local',
    isPublic: false,
    title: 'Pasta Carbonara Auténtica',
    imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80',
    prepTime: '15 min / 10 min',
    servings: '2 per.',
    budget: 'Medio',
    rating: 5,
    difficulty: 3,
    category: 'Carnes',
    tags: ['Carnes'],
    isFavorite: true,
    views: 120,
    ingredientLists: [
      {
        portionName: 'Para 2 personas',
        items: [
          { name: 'Espaguetis', amount: '200g' },
          { name: 'Guanciale o Panceta', amount: '100g' },
          { name: 'Yemas de huevo', amount: '3' },
          { name: 'Queso Pecorino Romano', amount: '50g' },
          { name: 'Pimienta negra', amount: 'al gusto' }
        ]
      }
    ],
    instructions: [
      'Cocer la pasta en agua con sal.',
      'Dorar el guanciale en una sartén sin aceite.',
      'Mezclar las yemas con el queso y pimienta.',
      'Mezclar todo fuera del fuego con un poco de agua de cocción.'
    ],
    chefNotes: 'Es vital no cocinar el huevo con fuego directo para evitar que se cuaje.',
    createdAt: '2023-10-24',
    updatedAt: '2023-10-24'
  },
  {
    id: 'receta-torta-chocolate',
    userId: 'usuario-local',
    isPublic: false,
    title: 'Torta de Chocolate Húmeda',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    prepTime: '30 min',
    servings: '8 per.',
    budget: 'Medio',
    rating: 4,
    difficulty: 4,
    category: 'Repostería',
    tags: ['Repostería'],
    isFavorite: false,
    views: 95,
    ingredientLists: [
      {
        portionName: 'Masa del bizcocho',
        items: [
          { name: 'Harina de trigo', amount: '250g' },
          { name: 'Cacao en polvo amargo', amount: '75g' },
          { name: 'Azúcar', amount: '200g' },
          { name: 'Huevos', amount: '3 unidades' },
          { name: 'Leche tibia', amount: '200ml' },
          { name: 'Aceite de girasol', amount: '100ml' },
          { name: 'Polvo de hornear', amount: '1 cdta' }
        ]
      },
      {
        portionName: 'Cobertura de ganache',
        items: [
          { name: 'Chocolate semiamargo', amount: '150g' },
          { name: 'Crema de leche / Nata', amount: '100ml' }
        ]
      }
    ],
    instructions: [
      'Precalentar el horno a 180°C y enmantecar el molde.',
      'Batir los huevos con el azúcar hasta que doblen su volumen.',
      'Incorporar los ingredientes secos tamizados alternando con la leche y el aceite.',
      'Hornear durante 35-40 minutos o hasta que al insertar un palillo salga limpio.',
      'Derretir el chocolate con la nata caliente y cubrir la torta una vez templada.'
    ],
    chefNotes: 'No abras el horno durante los primeros 25 minutos para que el bizcocho no pierda volumen.',
    createdAt: '2023-11-05',
    updatedAt: '2023-11-05'
  },
  {
    id: 'receta-ensalada-quinoa',
    userId: 'usuario-local',
    isPublic: false,
    title: 'Ensalada de Quinoa Vegana',
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    prepTime: '10 min',
    servings: '2 per.',
    budget: 'Bajo',
    rating: 5,
    difficulty: 1,
    category: 'Vegano',
    tags: ['Vegano', 'Bajo Presupuesto'],
    isFavorite: true,
    views: 80,
    ingredientLists: [
      {
        portionName: 'Base fresca',
        items: [
          { name: 'Quinoa cocida', amount: '150g' },
          { name: 'Aguacate / Palta', amount: '1 unidad' },
          { name: 'Tomates cherry', amount: '100g' },
          { name: 'Pepino en cubos', amount: '1/2 unidad' },
          { name: 'Aceite de oliva virgen extra y limón', amount: '2 cdas' }
        ]
      }
    ],
    instructions: [
      'Lavar y escurrir los vegetales frescos.',
      'Cortar los tomates cherry por la mitad y el aguacate en dados medianos.',
      'Mezclar la quinoa ya fría con los vegetales en un bol grande.',
      'Emulsionar el aceite de oliva con el zumo de limón y bañar la ensalada justo antes de servir.'
    ],
    chefNotes: 'Tostar ligeramente la quinoa seca antes de hervirla resalta un profundo toque a frutos secos.',
    createdAt: '2023-12-01',
    updatedAt: '2023-12-01'
  },
  {
    id: 'receta-risotto-champinones',
    userId: 'usuario-local',
    isPublic: false,
    title: 'Risotto de Champiñones Silvestres',
    imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80',
    prepTime: '25 min',
    servings: '3 per.',
    budget: 'Bajo',
    rating: 5,
    difficulty: 2,
    category: 'Vegetariano',
    tags: ['Vegetariano', 'Bajo Presupuesto'],
    isFavorite: false,
    views: 64,
    ingredientLists: [
      {
        portionName: 'Para 3 personas',
        items: [
          { name: 'Arroz arborio o carnaroli', amount: '250g' },
          { name: 'Champiñones y setas frescas', amount: '200g' },
          { name: 'Caldo de verduras caliente', amount: '750ml' },
          { name: 'Cebolla picada fina', amount: '1 unidad' },
          { name: 'Mantequilla y queso parmesano', amount: '40g' }
        ]
      }
    ],
    instructions: [
      'Pochar la cebolla en una cazuela baja y añadir las setas troceadas.',
      'Incorporar el arroz y nacarar durante 2 minutos hasta que esté translúcido.',
      'Añadir el caldo vegetal caliente cucharón a cucharón, removiendo con frecuencia.',
      'Mantecar con la mantequilla fría y el queso rallado antes de emplatar.'
    ],
    chefNotes: 'El secreto del risotto está en la constancia al remover para liberar el almidón del grano.',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: 'receta-mojito-clasico',
    userId: 'usuario-local',
    isPublic: false,
    title: 'Mojito Clásico Cubano',
    imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    prepTime: '5 min',
    servings: '1 copa',
    budget: 'Bajo',
    rating: 5,
    difficulty: 1,
    category: 'Cócteles',
    tags: ['Cócteles', 'Bajo Presupuesto'],
    isFavorite: false,
    views: 42,
    ingredientLists: [
      {
        portionName: 'Por copa',
        items: [
          { name: 'Ron blanco cubano', amount: '50ml' },
          { name: 'Hojas de hierbabuena fresca', amount: '8-10 hojas' },
          { name: 'Zumo de lima fresca', amount: '30ml' },
          { name: 'Azúcar blanco o sirope', amount: '2 cucharaditas' },
          { name: 'Agua con gas o soda', amount: 'Completar copa' },
          { name: 'Hielo picado', amount: 'Al gusto' }
        ]
      }
    ],
    instructions: [
      'En un vaso ancho, colocar la hierbabuena con el azúcar y el zumo de lima.',
      'Presionar suavemente con el mortero sin romper las hojas para liberar los aceites esenciales.',
      'Llenar el vaso con hielo picado hasta el tope.',
      'Verter el ron blanco y completar con soda con gas; remover delicadamente con cuchara de bar.'
    ],
    chefNotes: 'No machaques la hierbabuena en exceso, ya que la clorofila rota aporta amargor.',
    createdAt: '2024-02-10',
    updatedAt: '2024-02-10'
  }
];
