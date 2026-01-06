// Types
export interface Category {
  id: number
  name: string
  description: string
}

export interface Supplier {
  id: number
  name: string
  email: string
  phone: string
  address: string
}

export interface Ingredient {
  id: number
  name: string
  currentStock: number
  minStock: number
  maxStock: number
  unit: string
  pricePerUnit: number
  categoryId: number
  categoryName: string
  supplierId: number
  supplierName: string
  lastUpdated: Date
  status: "ok" | "low" | "critical" | "out"
}

export interface Recipe {
  id: number
  name: string
  categoryId: number
  categoryName: string
  ingredients: Array<{
    ingredientId: number
    ingredientName: string
    quantity: number
    unit: string
  }>
  instructions: string
  prepTime: number
  cookTime: number
  servings: number
  cost: number
  price: number
  margin: number
  status: "active" | "inactive"
  createdAt: Date
}

export interface Order {
  id: number
  orderNumber: string
  clientId: number
  clientName: string
  clientEmail: string
  items: Array<{
    recipeId: number
    recipeName: string
    quantity: number
    unitPrice: number
    totalPrice: number
  }>
  totalAmount: number
  status: "pending" | "confirmed" | "in_progress" | "ready" | "delivered" | "cancelled"
  orderDate: Date
  deliveryDate: Date
  notes: string
}

export interface Client {
  id: number
  name: string
  email: string
  phone: string
  address: string
  type: "individual" | "business"
  createdAt: Date
}

export interface StockMovement {
  id: number
  ingredientId: number
  ingredientName: string
  type: "in" | "out" | "adjustment"
  quantity: number
  unit: string
  reason: string
  userName: string
  timestamp: Date
}

export interface Production {
  id: number
  recipeId: number
  recipeName: string
  plannedQuantity: number
  producedQuantity: number
  status: "planned" | "in_progress" | "completed" | "cancelled"
  startDate: Date
  endDate?: Date
  assignedBaker: string
  team: "morning" | "afternoon" | "night"
  notes: string
}

// Mock Data
export const initialCategories: Category[] = [
  { id: 1, name: "Farines", description: "Farines et céréales" },
  { id: 2, name: "Produits laitiers", description: "Lait, beurre, crème" },
  { id: 3, name: "Sucres", description: "Sucres et édulcorants" },
  { id: 4, name: "Chocolat", description: "Chocolats et cacao" },
  { id: 5, name: "Fruits", description: "Fruits frais et secs" },
  { id: 6, name: "Épices", description: "Épices et arômes" },
  { id: 7, name: "Œufs", description: "Œufs et ovoproduits" },
]

export const initialSuppliers: Supplier[] = [
  {
    id: 1,
    name: "Minoterie Dupont",
    email: "contact@minoterie-dupont.fr",
    phone: "01 23 45 67 89",
    address: "123 Rue de la Farine, 75001 Paris",
  },
  {
    id: 2,
    name: "Laiterie Martin",
    email: "commandes@laiterie-martin.fr",
    phone: "01 34 56 78 90",
    address: "456 Avenue du Lait, 75002 Paris",
  },
  {
    id: 3,
    name: "Sucrerie Centrale",
    email: "vente@sucrerie-centrale.fr",
    phone: "01 45 67 89 01",
    address: "789 Boulevard du Sucre, 75003 Paris",
  },
  {
    id: 4,
    name: "Chocolaterie Deluxe",
    email: "pro@chocolaterie-deluxe.fr",
    phone: "01 56 78 90 12",
    address: "321 Rue du Cacao, 75004 Paris",
  },
]

export const initialIngredients: Ingredient[] = [
  {
    id: 1,
    name: "Farine T55",
    currentStock: 25,
    minStock: 10,
    maxStock: 100,
    unit: "kg",
    pricePerUnit: 1.2,
    categoryId: 1,
    categoryName: "Farines",
    supplierId: 1,
    supplierName: "Minoterie Dupont",
    lastUpdated: new Date(),
    status: "ok",
  },
  {
    id: 2,
    name: "Beurre doux",
    currentStock: 5,
    minStock: 8,
    maxStock: 50,
    unit: "kg",
    pricePerUnit: 6.5,
    categoryId: 2,
    categoryName: "Produits laitiers",
    supplierId: 2,
    supplierName: "Laiterie Martin",
    lastUpdated: new Date(),
    status: "low",
  },
  {
    id: 3,
    name: "Sucre blanc",
    currentStock: 2,
    minStock: 5,
    maxStock: 30,
    unit: "kg",
    pricePerUnit: 0.8,
    categoryId: 3,
    categoryName: "Sucres",
    supplierId: 3,
    supplierName: "Sucrerie Centrale",
    lastUpdated: new Date(),
    status: "critical",
  },
  {
    id: 4,
    name: "Chocolat noir 70%",
    currentStock: 15,
    minStock: 5,
    maxStock: 25,
    unit: "kg",
    pricePerUnit: 12.5,
    categoryId: 4,
    categoryName: "Chocolat",
    supplierId: 4,
    supplierName: "Chocolaterie Deluxe",
    lastUpdated: new Date(),
    status: "ok",
  },
  {
    id: 5,
    name: "Œufs frais",
    currentStock: 0,
    minStock: 10,
    maxStock: 50,
    unit: "douzaine",
    pricePerUnit: 3.2,
    categoryId: 7,
    categoryName: "Œufs",
    supplierId: 2,
    supplierName: "Laiterie Martin",
    lastUpdated: new Date(),
    status: "out",
  },
  {
    id: 6,
    name: "Crème liquide 35%",
    currentStock: 8,
    minStock: 5,
    maxStock: 20,
    unit: "L",
    pricePerUnit: 4.8,
    categoryId: 2,
    categoryName: "Produits laitiers",
    supplierId: 2,
    supplierName: "Laiterie Martin",
    lastUpdated: new Date(),
    status: "ok",
  },
  {
    id: 7,
    name: "Vanille en gousse",
    currentStock: 12,
    minStock: 5,
    maxStock: 30,
    unit: "pièce",
    pricePerUnit: 2.5,
    categoryId: 6,
    categoryName: "Épices",
    supplierId: 4,
    supplierName: "Chocolaterie Deluxe",
    lastUpdated: new Date(),
    status: "ok",
  },
  {
    id: 8,
    name: "Fraises fraîches",
    currentStock: 3,
    minStock: 5,
    maxStock: 15,
    unit: "kg",
    pricePerUnit: 8.5,
    categoryId: 5,
    categoryName: "Fruits",
    supplierId: 2,
    supplierName: "Laiterie Martin",
    lastUpdated: new Date(),
    status: "low",
  },
  {
    id: 9,
    name: "Sucre glace",
    currentStock: 1,
    minStock: 3,
    maxStock: 15,
    unit: "kg",
    pricePerUnit: 1.1,
    categoryId: 3,
    categoryName: "Sucres",
    supplierId: 3,
    supplierName: "Sucrerie Centrale",
    lastUpdated: new Date(),
    status: "critical",
  },
  {
    id: 10,
    name: "Amandes en poudre",
    currentStock: 6,
    minStock: 3,
    maxStock: 20,
    unit: "kg",
    pricePerUnit: 15.2,
    categoryId: 5,
    categoryName: "Fruits",
    supplierId: 4,
    supplierName: "Chocolaterie Deluxe",
    lastUpdated: new Date(),
    status: "ok",
  },
  {
    id: 11,
    name: "Lait entier",
    currentStock: 2,
    minStock: 8,
    maxStock: 25,
    unit: "L",
    pricePerUnit: 1.8,
    categoryId: 2,
    categoryName: "Produits laitiers",
    supplierId: 2,
    supplierName: "Laiterie Martin",
    lastUpdated: new Date(),
    status: "critical",
  },
  {
    id: 12,
    name: "Cacao en poudre",
    currentStock: 4,
    minStock: 6,
    maxStock: 18,
    unit: "kg",
    pricePerUnit: 8.9,
    categoryId: 4,
    categoryName: "Chocolat",
    supplierId: 4,
    supplierName: "Chocolaterie Deluxe",
    lastUpdated: new Date(),
    status: "low",
  },
  {
    id: 13,
    name: "Farine d'amande",
    currentStock: 3,
    minStock: 5,
    maxStock: 15,
    unit: "kg",
    pricePerUnit: 18.5,
    categoryId: 1,
    categoryName: "Farines",
    supplierId: 1,
    supplierName: "Minoterie Dupont",
    lastUpdated: new Date(),
    status: "low",
  },
]

export const initialRecipes: Recipe[] = [
  {
    id: 1,
    name: "Tarte aux fraises",
    categoryId: 5,
    categoryName: "Fruits",
    ingredients: [
      { ingredientId: 1, ingredientName: "Farine T55", quantity: 0.25, unit: "kg" },
      { ingredientId: 2, ingredientName: "Beurre doux", quantity: 0.125, unit: "kg" },
      { ingredientId: 3, ingredientName: "Sucre blanc", quantity: 0.1, unit: "kg" },
      { ingredientId: 8, ingredientName: "Fraises fraîches", quantity: 0.5, unit: "kg" },
      { ingredientId: 6, ingredientName: "Crème liquide 35%", quantity: 0.2, unit: "L" },
    ],
    instructions:
      "1. Préparer la pâte brisée\n2. Étaler et cuire à blanc\n3. Préparer la crème pâtissière\n4. Garnir de fraises",
    prepTime: 45,
    cookTime: 25,
    servings: 8,
    cost: 4.5,
    price: 18.0,
    margin: 13.5,
    status: "active",
    createdAt: new Date("2024-01-15"),
  },
  {
    id: 2,
    name: "Gâteau au chocolat",
    categoryId: 4,
    categoryName: "Chocolat",
    ingredients: [
      { ingredientId: 1, ingredientName: "Farine T55", quantity: 0.2, unit: "kg" },
      { ingredientId: 4, ingredientName: "Chocolat noir 70%", quantity: 0.2, unit: "kg" },
      { ingredientId: 2, ingredientName: "Beurre doux", quantity: 0.15, unit: "kg" },
      { ingredientId: 3, ingredientName: "Sucre blanc", quantity: 0.15, unit: "kg" },
      { ingredientId: 5, ingredientName: "Œufs frais", quantity: 0.5, unit: "douzaine" },
    ],
    instructions:
      "1. Faire fondre le chocolat et le beurre\n2. Mélanger avec les œufs et le sucre\n3. Ajouter la farine\n4. Cuire 35 min à 180°C",
    prepTime: 20,
    cookTime: 35,
    servings: 10,
    cost: 3.8,
    price: 22.0,
    margin: 18.2,
    status: "active",
    createdAt: new Date("2024-01-10"),
  },
  {
    id: 3,
    name: "Macarons vanille",
    categoryId: 6,
    categoryName: "Épices",
    ingredients: [
      { ingredientId: 13, ingredientName: "Farine d'amande", quantity: 0.125, unit: "kg" },
      { ingredientId: 9, ingredientName: "Sucre glace", quantity: 0.2, unit: "kg" },
      { ingredientId: 5, ingredientName: "Œufs frais", quantity: 0.25, unit: "douzaine" },
      { ingredientId: 7, ingredientName: "Vanille en gousse", quantity: 1, unit: "pièce" },
      { ingredientId: 2, ingredientName: "Beurre doux", quantity: 0.1, unit: "kg" },
    ],
    instructions:
      "1. Macaronage de la poudre d'amande\n2. Montage des blancs\n3. Dressage et repos\n4. Cuisson 12 min à 150°C",
    prepTime: 60,
    cookTime: 12,
    servings: 20,
    cost: 5.2,
    price: 50.0,
    margin: 44.8,
    status: "active",
    createdAt: new Date("2024-01-20"),
  },
]

export const initialClients: Client[] = [
  {
    id: 1,
    name: "Marie Dubois",
    email: "marie.dubois@email.com",
    phone: "06 12 34 56 78",
    address: "15 Rue de la Paix, 75001 Paris",
    type: "individual",
    createdAt: new Date("2024-01-05"),
  },
  {
    id: 2,
    name: "Restaurant Le Gourmet",
    email: "commandes@legourmet.fr",
    phone: "01 42 33 44 55",
    address: "28 Avenue des Champs, 75008 Paris",
    type: "business",
    createdAt: new Date("2024-01-08"),
  },
  {
    id: 3,
    name: "Pierre Martin",
    email: "p.martin@gmail.com",
    phone: "06 98 76 54 32",
    address: "42 Boulevard Saint-Germain, 75005 Paris",
    type: "individual",
    createdAt: new Date("2024-01-12"),
  },
  {
    id: 4,
    name: "Café des Arts",
    email: "contact@cafedesarts.fr",
    phone: "01 55 66 77 88",
    address: "7 Place du Tertre, 75018 Paris",
    type: "business",
    createdAt: new Date("2024-01-18"),
  },
  {
    id: 5,
    name: "Sophie Laurent",
    email: "sophie.laurent@yahoo.fr",
    phone: "06 11 22 33 44",
    address: "33 Rue de Rivoli, 75004 Paris",
    type: "individual",
    createdAt: new Date("2024-01-22"),
  },
]

export const initialOrders: Order[] = [
  {
    id: 1,
    orderNumber: "CMD-2024-001",
    clientId: 1,
    clientName: "Marie Dubois",
    clientEmail: "marie.dubois@email.com",
    items: [{ recipeId: 1, recipeName: "Tarte aux fraises", quantity: 1, unitPrice: 18.0, totalPrice: 18.0 }],
    totalAmount: 18.0,
    status: "delivered",
    orderDate: new Date("2024-01-25"),
    deliveryDate: new Date("2024-01-26"),
    notes: "Livraison à 14h",
  },
  {
    id: 2,
    orderNumber: "CMD-2024-002",
    clientId: 2,
    clientName: "Restaurant Le Gourmet",
    clientEmail: "commandes@legourmet.fr",
    items: [
      { recipeId: 2, recipeName: "Gâteau au chocolat", quantity: 3, unitPrice: 22.0, totalPrice: 66.0 },
      { recipeId: 1, recipeName: "Tarte aux fraises", quantity: 2, unitPrice: 18.0, totalPrice: 36.0 },
    ],
    totalAmount: 102.0,
    status: "confirmed",
    orderDate: new Date("2024-01-28"),
    deliveryDate: new Date("2024-01-30"),
    notes: "Commande pour événement spécial",
  },
  {
    id: 3,
    orderNumber: "CMD-2024-003",
    clientId: 3,
    clientName: "Pierre Martin",
    clientEmail: "p.martin@gmail.com",
    items: [{ recipeId: 3, recipeName: "Macarons vanille", quantity: 1, unitPrice: 50.0, totalPrice: 50.0 }],
    totalAmount: 50.0,
    status: "in_progress",
    orderDate: new Date("2024-01-29"),
    deliveryDate: new Date("2024-01-31"),
    notes: "Emballage cadeau demandé",
  },
  {
    id: 4,
    orderNumber: "CMD-2024-004",
    clientId: 4,
    clientName: "Café des Arts",
    clientEmail: "contact@cafedesarts.fr",
    items: [
      { recipeId: 2, recipeName: "Gâteau au chocolat", quantity: 2, unitPrice: 22.0, totalPrice: 44.0 },
      { recipeId: 3, recipeName: "Macarons vanille", quantity: 2, unitPrice: 50.0, totalPrice: 100.0 },
    ],
    totalAmount: 144.0,
    status: "pending",
    orderDate: new Date("2024-01-30"),
    deliveryDate: new Date("2024-02-01"),
    notes: "Livraison matinale souhaitée",
  },
]

export const initialStockMovements: StockMovement[] = [
  {
    id: 1,
    ingredientId: 1,
    ingredientName: "Farine T55",
    type: "in",
    quantity: 50,
    unit: "kg",
    reason: "Réapprovisionnement",
    userName: "Admin",
    timestamp: new Date("2024-01-20"),
  },
  {
    id: 2,
    ingredientId: 1,
    ingredientName: "Farine T55",
    type: "out",
    quantity: 25,
    unit: "kg",
    reason: "Production tartes",
    userName: "Boulanger",
    timestamp: new Date("2024-01-25"),
  },
  {
    id: 3,
    ingredientId: 2,
    ingredientName: "Beurre doux",
    type: "in",
    quantity: 20,
    unit: "kg",
    reason: "Livraison hebdomadaire",
    userName: "Admin",
    timestamp: new Date("2024-01-22"),
  },
  {
    id: 4,
    ingredientId: 2,
    ingredientName: "Beurre doux",
    type: "out",
    quantity: 15,
    unit: "kg",
    reason: "Production viennoiseries",
    userName: "Boulanger",
    timestamp: new Date("2024-01-28"),
  },
  {
    id: 5,
    ingredientId: 3,
    ingredientName: "Sucre blanc",
    type: "in",
    quantity: 25,
    unit: "kg",
    reason: "Stock initial",
    userName: "Admin",
    timestamp: new Date("2024-01-15"),
  },
  {
    id: 6,
    ingredientId: 3,
    ingredientName: "Sucre blanc",
    type: "out",
    quantity: 23,
    unit: "kg",
    reason: "Production diverses",
    userName: "Pâtissier",
    timestamp: new Date("2024-01-29"),
  },
]

export const initialProductions: Production[] = [
  {
    id: 1,
    recipeId: 1,
    recipeName: "Tarte aux fraises",
    plannedQuantity: 5,
    producedQuantity: 5,
    status: "completed",
    startDate: new Date("2024-01-25T06:00:00"),
    endDate: new Date("2024-01-25T09:30:00"),
    assignedBaker: "Jean Dupont",
    team: "morning",
    notes: "Production réussie, qualité excellente",
  },
  {
    id: 2,
    recipeId: 2,
    recipeName: "Gâteau au chocolat",
    plannedQuantity: 8,
    producedQuantity: 6,
    status: "in_progress",
    startDate: new Date("2024-01-30T08:00:00"),
    assignedBaker: "Marie Leroy",
    team: "morning",
    notes: "En cours de cuisson",
  },
  {
    id: 3,
    recipeId: 3,
    recipeName: "Macarons vanille",
    plannedQuantity: 10,
    producedQuantity: 0,
    status: "planned",
    startDate: new Date("2024-01-31T14:00:00"),
    assignedBaker: "Pierre Martin",
    team: "afternoon",
    notes: "Préparation prévue pour demain",
  },
  {
    id: 4,
    recipeId: 1,
    recipeName: "Tarte aux fraises",
    plannedQuantity: 3,
    producedQuantity: 0,
    status: "planned",
    startDate: new Date("2024-02-01T06:30:00"),
    assignedBaker: "Jean Dupont",
    team: "morning",
    notes: "Commande spéciale Restaurant Le Gourmet",
  },
]

export const mockData = {
  categories: initialCategories,
  suppliers: initialSuppliers,
  ingredients: initialIngredients,
  recipes: initialRecipes,
  clients: initialClients,
  orders: initialOrders,
  stockMovements: initialStockMovements,
  productions: initialProductions,
};
