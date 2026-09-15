import type { Recipe } from '../types/recipe';

export const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'receta-pasta-carbonara',
    userId: 'chef-mario',
    authorId: 'chef-mario',
    authorName: 'Chef Mario Rossi',
    authorPhotoURL: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80',
    isPublic: true,
    isDraft: false,
    title: 'Pasta Carbonara Auténtica',
    imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80',
    prepTime: '00:25',
    servings: '2',
    budget: 'Medio',
    rating: 5,
    ratingAverage: 4.9,
    ratingsCount: 38,
    savedCount: 52,
    difficulty: 3,
    category: 'Carnes',
    tags: ['Carnes', 'Pasta', 'Italiana'],
    isFavorite: true,
    views: 120,
    sourceUrl: 'https://es.wikipedia.org/wiki/Carbonara',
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
      'Poner a hervir abundante agua con sal en una olla grande y cocer la pasta hasta que esté al dente.',
      'Cortar el guanciale en tiras gruesas y dorar en una sartén a fuego medio sin añadir aceite extra, hasta que esté crujiente por fuera y tierno por dentro.',
      'En un bol templado, batir enérgicamente las yemas de huevo con el queso Pecorino rallado fino y abundante pimienta negra recién molida hasta formar una crema densa.',
      'Escurrir la pasta reservando media taza del agua de cocción con almidón.',
      'Volcar la pasta caliente en la sartén con el guanciale apagada del fuego. Incorporar la mezcla de yemas y remover vigorosamente añadiendo un hilo de agua de cocción para emulsionar una salsa sedosa sin que el huevo cuaje.'
    ],
    chefNotes: 'Es vital no cocinar el huevo con fuego directo para evitar que se cuaje y arruine la emulsión cremosa.',
    createdAt: '2023-10-24',
    updatedAt: '2023-10-24'
  },
  {
    id: 'receta-torta-chocolate',
    userId: 'chef-sofia',
    authorId: 'chef-sofia',
    authorName: 'Chef Sofía Repostería',
    authorPhotoURL: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=200&q=80',
    isPublic: true,
    isDraft: false,
    title: 'Torta de Chocolate Húmeda',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    prepTime: '00:50',
    servings: '8',
    budget: 'Medio',
    rating: 4,
    ratingAverage: 4.8,
    ratingsCount: 22,
    savedCount: 41,
    difficulty: 4,
    category: 'Repostería',
    tags: ['Repostería', 'Postres', 'Chocolate'],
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
      'Precalentar el horno a 180°C (350°F) y enmantecar/enharinar un molde desmontable de 22 cm.',
      'Batir los huevos enteros con el azúcar en batidora a velocidad alta durante 6 minutos hasta que blanqueen y doblen su volumen.',
      'Incorporar los ingredientes secos tamizados alternando suavemente con la leche tibia y el aceite de girasol usando movimientos envolventes con espátula.',
      'Hornear durante 35-40 minutos sin abrir el horno. Comprobar la cocción insertando un palillo en el centro hasta que salga limpio.',
      'Calentar la nata casi a ebullición, verter sobre el chocolate picado, reposar 2 minutos y mezclar en círculos hasta obtener una ganache brillante. Bañar la torta templada.'
    ],
    chefNotes: 'No abras el horno durante los primeros 25 minutos para que el bizcocho no pierda volumen ni temperatura.',
    createdAt: '2023-11-05',
    updatedAt: '2023-11-05'
  },
  {
    id: 'receta-ensalada-quinoa',
    userId: 'chef-carlos',
    authorId: 'chef-carlos',
    authorName: 'Chef Carlos Verde',
    authorPhotoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    isPublic: true,
    isDraft: false,
    title: 'Ensalada de Quinoa Vegana',
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    prepTime: '00:15',
    servings: '2',
    budget: 'Bajo',
    rating: 5,
    ratingAverage: 4.7,
    ratingsCount: 19,
    savedCount: 30,
    difficulty: 1,
    category: 'Vegano',
    tags: ['Vegano', 'Bajo Presupuesto', 'Saludable'],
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
      'Lavar y escurrir minuciosamente los vegetales frescos.',
      'Cortar los tomates cherry por la mitad y el aguacate en cubos medianos con un toque de limón para evitar oxidación.',
      'Mezclar la quinoa previamente cocida y fría con los vegetales en un bol espacioso.',
      'Emulsionar el aceite de oliva virgen extra con el zumo de limón fresco, sal marina y pimienta, y bañar la ensalada justo antes de llevar a la mesa.'
    ],
    chefNotes: 'Tostar ligeramente la quinoa seca antes de hervirla resalta un profundo y agradable sabor a frutos secos.',
    createdAt: '2023-12-01',
    updatedAt: '2023-12-01'
  },
  {
    id: 'receta-risotto-champinones',
    userId: 'usuario-local',
    authorId: 'usuario-local',
    authorName: 'Tú (Chef)',
    authorPhotoURL: '',
    isPublic: false,
    isDraft: false,
    title: 'Risotto de Champiñones Silvestres',
    imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80',
    prepTime: '00:30',
    servings: '3',
    budget: 'Bajo',
    rating: 5,
    ratingAverage: 5.0,
    ratingsCount: 4,
    savedCount: 8,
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
      'Pochar la cebolla en una cazuela baja con un chorrito de aceite de oliva y añadir las setas troceadas hasta dorar.',
      'Incorporar el arroz y nacarar durante 2 minutos a fuego medio hasta que los granos se vuelvan ligeramente translúcidos.',
      'Añadir el caldo vegetal caliente cucharón a cucharón, removiendo de forma continua y constante.',
      'Mantecar con la mantequilla muy fría y el queso parmesano rallado antes de emplatar de inmediato.'
    ],
    chefNotes: 'El secreto del risotto está en la constancia al remover para liberar el almidón del grano y lograr textura melosa.',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: 'receta-mojito-clasico',
    userId: 'usuario-local',
    authorId: 'usuario-local',
    authorName: 'Tú (Chef)',
    authorPhotoURL: '',
    isPublic: true,
    isDraft: false,
    title: 'Mojito Clásico Cubano',
    imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    prepTime: '00:05',
    servings: '1',
    budget: 'Bajo',
    rating: 5,
    ratingAverage: 4.6,
    ratingsCount: 15,
    savedCount: 21,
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
      'En un vaso ancho, colocar la hierbabuena fresca con el azúcar y el zumo recién exprimido de lima.',
      'Presionar delicadamente con un mortero sin desgarrar las hojas para liberar los aceites esenciales aromáticos.',
      'Llenar el vaso con abundante hielo picado hasta el tope.',
      'Verter el ron blanco y completar con soda o agua con gas; remover delicadamente con cuchara mezcladora.'
    ],
    chefNotes: 'No machaques la hierbabuena en exceso, ya que la clorofila rota de las nervaduras aporta un sabor amargo indeseado.',
    createdAt: '2024-02-10',
    updatedAt: '2024-02-10'
  }
];
