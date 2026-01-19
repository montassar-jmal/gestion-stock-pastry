"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect } from "react"

// Types
export interface Ingredient {
  id: number
  name: string
  category: string
  categoryName: string
  categoryId: number
  currentStock: number
  minStock: number
  maxStock: number
  unit: string
  unitPrice: number
  pricePerUnit: number
  status: "ok" | "low" | "critical" | "out"
  createdAt: Date
  lastUpdated: Date
  movementCount?: number
}

export interface Recipe {
  id: number
  name: string
  description?: string
  category: string
  categoryName: string
  categoryId: number
  servings: number
  prepTime: number
  cookTime: number
  difficulty: "easy" | "medium" | "hard"
  price: number
  cost: number
  status: "active" | "inactive" | "draft"
  instructions?: string
  imageUrl?: string
  createdAt: Date
  lastUpdated: Date
  ingredients: Array<{
    ingredientId: number
    ingredientName: string
    quantity: number
    unit: string
    notes?: string
  }>
  orderCount?: number
}

export interface Order {
  id: number
  orderNumber: string
  clientId: number
  clientName: string
  status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled"
  totalAmount: number
  deliveryDate?: Date
  orderDate: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
  items: Array<{
    id: number
    recipeId: number
    recipeName: string
    quantity: number
    price: number
    notes?: string
  }>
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

export interface Alert {
  id: number
  type: "stock" | "expiry" | "production" | "order"
  message: string
  details?: string
  severity: "low" | "medium" | "high" | "critical"
  isRead: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  id: number
  name: string
  description?: string
  color?: string
  ingredientCount?: number
  createdAt: Date
  updatedAt: Date
}

export interface Supplier {
  id: number
  name: string
  email?: string
  phone?: string
  address?: string
  contactName?: string
  ingredientCount?: number
  createdAt: Date
  updatedAt: Date
}

export interface Client {
  id: number
  name: string
  email?: string
  phone?: string
  address?: string
  notes?: string
  type: "individual" | "business"
  orderCount?: number
  createdAt: Date
  updatedAt: Date
}

interface DataState {
  ingredients: Ingredient[]
  recipes: Recipe[]
  orders: Order[]
  stockMovements: StockMovement[]
  alerts: Alert[]
  categories: Category[]
  suppliers: Supplier[]
  clients: Client[]
  isLoading: boolean
}

type DataAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_INGREDIENTS"; payload: Ingredient[] }
  | { type: "ADD_INGREDIENT"; payload: Ingredient }
  | { type: "UPDATE_INGREDIENT"; payload: Ingredient }
  | { type: "DELETE_INGREDIENT"; payload: number }
  | { type: "SET_RECIPES"; payload: Recipe[] }
  | { type: "ADD_RECIPE"; payload: Recipe }
  | { type: "UPDATE_RECIPE"; payload: Recipe }
  | { type: "DELETE_RECIPE"; payload: number }
  | { type: "SET_ORDERS"; payload: Order[] }
  | { type: "ADD_ORDER"; payload: Order }
  | { type: "UPDATE_ORDER"; payload: Order }
  | { type: "DELETE_ORDER"; payload: number }
  | { type: "ADD_STOCK_MOVEMENT"; payload: StockMovement }
  | { type: "SET_STOCK_MOVEMENTS"; payload: StockMovement[] }
  | { type: "SET_ALERTS"; payload: Alert[] }
  | { type: "ADD_ALERT"; payload: Alert }
  | { type: "UPDATE_ALERT"; payload: Alert }
  | { type: "DELETE_ALERT"; payload: number }
  | { type: "SET_CATEGORIES"; payload: Category[] }
  | { type: "ADD_CATEGORY"; payload: Category }
  | { type: "UPDATE_CATEGORY"; payload: Category }
  | { type: "DELETE_CATEGORY"; payload: number }
  | { type: "SET_SUPPLIERS"; payload: Supplier[] }
  | { type: "ADD_SUPPLIER"; payload: Supplier }
  | { type: "UPDATE_SUPPLIER"; payload: Supplier }
  | { type: "DELETE_SUPPLIER"; payload: number }
  | { type: "SET_CLIENTS"; payload: Client[] }
  | { type: "ADD_CLIENT"; payload: Client }
  | { type: "UPDATE_CLIENT"; payload: Client }
  | { type: "DELETE_CLIENT"; payload: number }

// Initial state
const initialState: DataState = {
  ingredients: [],
  recipes: [],
  orders: [],
  stockMovements: [],
  alerts: [],
  categories: [],
  suppliers: [],
  clients: [],
  isLoading: true,
}

// Reducer
function dataReducer(state: DataState, action: DataAction): DataState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }

    case "SET_INGREDIENTS":
      return { ...state, ingredients: action.payload }

    case "ADD_INGREDIENT":
      return { ...state, ingredients: [...state.ingredients, action.payload] }

    case "UPDATE_INGREDIENT":
      return {
        ...state,
        ingredients: state.ingredients.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }

    case "DELETE_INGREDIENT":
      return {
        ...state,
        ingredients: state.ingredients.filter((item) => item.id !== action.payload),
      }

    case "SET_RECIPES":
      return { ...state, recipes: action.payload }

    case "ADD_RECIPE":
      return { ...state, recipes: [...state.recipes, action.payload] }

    case "UPDATE_RECIPE":
      return {
        ...state,
        recipes: state.recipes.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }

    case "DELETE_RECIPE":
      return {
        ...state,
        recipes: state.recipes.filter((item) => item.id !== action.payload),
      }

    case "SET_ORDERS":
      return { ...state, orders: action.payload }

    case "ADD_ORDER":
      return { ...state, orders: [...state.orders, action.payload] }

    case "UPDATE_ORDER":
      return {
        ...state,
        orders: state.orders.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }

    case "DELETE_ORDER":
      return {
        ...state,
        orders: state.orders.filter((item) => item.id !== action.payload),
      }

    case "SET_STOCK_MOVEMENTS":
      return { ...state, stockMovements: action.payload }

    case "ADD_STOCK_MOVEMENT":
      return { ...state, stockMovements: [...state.stockMovements, action.payload] }

    case "SET_ALERTS":
      return { ...state, alerts: action.payload }

    case "ADD_ALERT":
      return { ...state, alerts: [...state.alerts, action.payload] }

    case "UPDATE_ALERT":
      return {
        ...state,
        alerts: state.alerts.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }

    case "DELETE_ALERT":
      return {
        ...state,
        alerts: state.alerts.filter((item) => item.id !== action.payload),
      }

    case "SET_CATEGORIES":
      return { ...state, categories: action.payload }

    case "ADD_CATEGORY":
      return { ...state, categories: [...state.categories, action.payload] }

    case "UPDATE_CATEGORY":
      return {
        ...state,
        categories: state.categories.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }

    case "DELETE_CATEGORY":
      return {
        ...state,
        categories: state.categories.filter((item) => item.id !== action.payload),
      }

    case "SET_SUPPLIERS":
      return { ...state, suppliers: action.payload }

    case "ADD_SUPPLIER":
      return { ...state, suppliers: [...state.suppliers, action.payload] }

    case "UPDATE_SUPPLIER":
      return {
        ...state,
        suppliers: state.suppliers.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }

    case "DELETE_SUPPLIER":
      return {
        ...state,
        suppliers: state.suppliers.filter((item) => item.id !== action.payload),
      }

    case "SET_CLIENTS":
      return { ...state, clients: action.payload }

    case "ADD_CLIENT":
      return { ...state, clients: [...state.clients, action.payload] }

    case "UPDATE_CLIENT":
      return {
        ...state,
        clients: state.clients.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }

    case "DELETE_CLIENT":
      return {
        ...state,
        clients: state.clients.filter((item) => item.id !== action.payload),
      }

    default:
      return state
  }
}

// Context
interface DataContextType extends DataState {
  dispatch: React.Dispatch<DataAction>
  addIngredient: (ingredient: Omit<Ingredient, "id" | "createdAt" | "lastUpdated" | "currentStock" | "category" | "categoryName" | "status" | "unitPrice" | "pricePerUnit" | "movementCount"> & { quantity?: number }) => Promise<void>
  updateIngredient: (ingredient: Ingredient) => Promise<void>
  deleteIngredient: (id: number) => Promise<void>
  updateStock: (ingredientId: number, quantity: number, type: "in" | "out", reason: string) => Promise<void>
  addRecipe: (recipe: Omit<Recipe, "id" | "createdAt" | "lastUpdated" | "category" | "categoryName" | "ingredients" | "price" | "cost" | "status" | "prepTime" | "cookTime" | "difficulty" | "instructions" | "orderCount"> & { ingredients?: Array<{ ingredientId: number; quantity: number }>; preparationTime?: number; cookingTime?: number }) => Promise<void>
  updateRecipe: (recipe: Recipe) => Promise<void>
  deleteRecipe: (id: number) => Promise<void>
  addOrder: (order: Omit<Order, "id" | "orderNumber" | "orderDate" | "clientName" | "items"> & { items?: Array<{ recipeId: number; quantity: number }> }) => Promise<void>
  updateOrder: (order: Order) => Promise<void>
  deleteOrder: (id: number) => Promise<void>
  addCategory: (category: Omit<Category, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateCategory: (category: Category) => Promise<void>
  deleteCategory: (id: number) => Promise<void>
  addSupplier: (supplier: Omit<Supplier, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateSupplier: (supplier: Supplier) => Promise<void>
  deleteSupplier: (id: number) => Promise<void>
  addClient: (client: Omit<Client, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateClient: (client: Client) => Promise<void>
  deleteClient: (id: number) => Promise<void>
  updateAlert: (alert: Alert) => Promise<void>
  deleteAlert: (id: number) => Promise<void>
  refreshData: () => Promise<void>
}

const DataContext = createContext<DataContextType | undefined>(undefined)

// Helper function to safely fetch JSON
async function safeFetch(url: string): Promise<any> {
  try {
    const response = await fetch(url)
    const text = await response.text()

    if (!response.ok) {
      // Only log non-404/500 errors to reduce noise during development
      if (response.status !== 404 && response.status !== 500) {
        console.warn(`API error for ${url}:`, response.status)
      }
      return []
    }

    try {
      return JSON.parse(text)
    } catch (e) {
      console.warn(`JSON parse error for ${url}`)
      return []
    }
  } catch (error: any) {
    // Handle network errors gracefully - suppress "Failed to fetch" errors
    // which are common during development when server is restarting
    const errorMessage = error?.message || String(error)
    if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
      // Silently handle network errors - they're expected during development
      return []
    }
    
    // Log other unexpected errors
    console.warn(`Fetch error for ${url}:`, errorMessage)
    return []
  }
}

const normalizeIngredient = (ingredient: any): Ingredient => {
  const currentStock = Number(ingredient.currentStock ?? ingredient.quantity ?? 0)
  const minStock = Number(ingredient.minStock ?? 0)
  const maxStock = Number(ingredient.maxStock ?? 100)
  const unitPrice = Number(ingredient.unitPrice ?? ingredient.unitCost ?? ingredient.pricePerUnit ?? 0)
  
  return {
    id: Number(ingredient.id),
    name: ingredient.name ?? "",
    category: ingredient.category ?? ingredient.categoryName ?? "Non catégorisé",
    categoryName: ingredient.categoryName ?? ingredient.category ?? "Non catégorisé",
    categoryId: Number(ingredient.categoryId ?? 0),
    currentStock,
    minStock,
    maxStock,
    unit: ingredient.unit ?? "kg",
    unitPrice,
    pricePerUnit: unitPrice,
    status: ingredient.status ?? "ok",
    createdAt: ingredient.createdAt ?? new Date().toISOString(),
    lastUpdated: ingredient.lastUpdated ?? ingredient.updatedAt ?? new Date().toISOString(),
    movementCount: ingredient.movementCount,
  }
}

const normalizeRecipe = (recipe: any): Recipe => {
  const createdAt = recipe.createdAt ?? new Date().toISOString()
  const updatedAt = recipe.updatedAt ?? createdAt

  return {
    id: Number(recipe.id),
    name: recipe.name ?? "",
    description: recipe.description ?? undefined,
    category: recipe.category ?? recipe.categoryName ?? "Non catégorisé",
    categoryName: recipe.categoryName ?? recipe.category ?? "Non catégorisé",
    categoryId: Number(recipe.categoryId ?? 0),
    servings: Number(recipe.servings ?? 1),
    prepTime: Number(recipe.prepTime ?? recipe.preparationTime ?? 0),
    cookTime: Number(recipe.cookTime ?? recipe.cookingTime ?? 0),
    difficulty: recipe.difficulty ?? "easy",
    price: Number(recipe.price ?? 0),
    cost: Number(recipe.cost ?? 0),
    status: recipe.status ?? "active",
    instructions: recipe.instructions ?? undefined,
    imageUrl: recipe.imageUrl ?? undefined,
    createdAt,
    lastUpdated: recipe.lastUpdated ?? updatedAt,
    ingredients: (recipe.ingredients || []).map((ing: any) => ({
      ingredientId: Number(ing.ingredientId ?? ing.id ?? 0),
      ingredientName: ing.ingredientName ?? ing.name ?? "",
      quantity: Number(ing.quantity ?? 0),
      unit: ing.unit ?? "",
      notes: ing.notes ?? undefined,
    })),
    orderCount: recipe.orderCount ?? recipe?._count?.orders ?? undefined,
  }
}

const normalizeAlert = (alert: any): Alert => {
  return {
    id: Number(alert.id),
    type: alert.type || "stock",
    message: alert.message || "",
    details: alert.details || undefined,
    severity: (alert.severity?.toLowerCase() || "medium") as "low" | "medium" | "high" | "critical",
    isRead: Boolean(alert.isRead ?? false),
    createdAt: alert.createdAt ?? new Date().toISOString(),
    updatedAt: alert.updatedAt ?? alert.createdAt ?? new Date().toISOString(),
  }
}

const normalizeOrder = (order: any): Order => {
  const orderDateRaw = order.orderDate ?? order.createdAt ?? new Date().toISOString()
  const deliveryDateRaw = order.deliveryDate ?? null

  return {
    id: Number(order.id),
    orderNumber: order.orderNumber ?? "",
    clientId: Number(order.clientId ?? 0),
    clientName: order.clientName ?? order.client?.name ?? "",
    status: order.status ?? "pending",
    totalAmount: Number(order.totalAmount ?? 0),
    deliveryDate: deliveryDateRaw ? new Date(deliveryDateRaw) : undefined,
    orderDate: new Date(orderDateRaw),
    notes: order.notes ?? undefined,
    createdAt: order.createdAt ?? orderDateRaw,
    updatedAt: order.updatedAt ?? orderDateRaw,
    items: (order.items || []).map((item: any) => ({
      id: Number(item.id ?? 0),
      recipeId: Number(item.recipeId ?? 0),
      recipeName: item.recipeName ?? item.recipe?.name ?? "",
      quantity: Number(item.quantity ?? 0),
      price: Number(item.price ?? item.unitPrice ?? 0),
      notes: item.notes ?? undefined,
    })),
  }
}
// Provider
export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(dataReducer, initialState)

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      dispatch({ type: "SET_LOADING", payload: true })

      try {
        const [ingredients, recipes, orders, stockMovements, alerts, categories, suppliers, clients] =
          await Promise.all([
            safeFetch("/api/ingredients"),
            safeFetch("/api/recipes"),
            safeFetch("/api/orders"),
            safeFetch("/api/stock-movements"),
            safeFetch("/api/alerts"),
            safeFetch("/api/categories"),
            safeFetch("/api/suppliers"),
            safeFetch("/api/clients"),
          ])

        dispatch({ type: "SET_INGREDIENTS", payload: ingredients.map(normalizeIngredient) })
        dispatch({ type: "SET_RECIPES", payload: recipes.map(normalizeRecipe) })
        dispatch({ type: "SET_ORDERS", payload: orders.map(normalizeOrder) })
        dispatch({ type: "SET_STOCK_MOVEMENTS", payload: stockMovements })
        dispatch({ type: "SET_ALERTS", payload: alerts.map(normalizeAlert) })
        dispatch({ type: "SET_CATEGORIES", payload: categories })
        dispatch({ type: "SET_SUPPLIERS", payload: suppliers })
        dispatch({ type: "SET_CLIENTS", payload: clients })
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        dispatch({ type: "SET_LOADING", payload: false })
      }
    }

    loadData()
  }, [])

  // Helper functions
  const addIngredient = async (ingredientData: Omit<Ingredient, "id" | "createdAt" | "lastUpdated" | "currentStock" | "category" | "categoryName" | "status" | "unitPrice" | "pricePerUnit" | "movementCount"> & { quantity?: number }) => {
    try {
      const response = await fetch("/api/ingredients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ingredientData),
      })

      if (!response.ok) {
        let errorMessage = "Failed to create ingredient"
        try {
          const errorText = await response.text()
          console.error("API Error Response:", errorText)
          
          if (errorText) {
            try {
              const errorData = JSON.parse(errorText)
              errorMessage = errorData.error || errorData.details || errorMessage
            } catch {
              // If not JSON, use the text as error message
              errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`
            }
          } else {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`
          }
        } catch (parseError) {
          console.error("Error parsing error response:", parseError)
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const newIngredient = await response.json()
      dispatch({ type: "ADD_INGREDIENT", payload: newIngredient })
    } catch (error) {
      console.error("Error adding ingredient:", error)
      throw error
    }
  }

  const updateIngredient = async (ingredient: Ingredient) => {
    try {
      const response = await fetch(`/api/ingredients/${ingredient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ingredient),
      })

      if (!response.ok) throw new Error("Failed to update ingredient")

      const updatedIngredient = await response.json()
      dispatch({ type: "UPDATE_INGREDIENT", payload: updatedIngredient })
    } catch (error) {
      console.error("Error updating ingredient:", error)
      throw error
    }
  }

  const deleteIngredient = async (id: number) => {
    try {
      const response = await fetch(`/api/ingredients/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete ingredient")
      dispatch({ type: "DELETE_INGREDIENT", payload: id })
    } catch (error) {
      console.error("Error deleting ingredient:", error)
      throw error
    }
  }

  const updateStock = async (ingredientId: number, quantity: number, type: "in" | "out", reason: string) => {
    try {
      const response = await fetch(`/api/ingredients/${ingredientId}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity, type, reason, userName: "User" }),
      })

      if (!response.ok) throw new Error("Failed to update stock")

      const updatedIngredient = await response.json()
      dispatch({ type: "UPDATE_INGREDIENT", payload: updatedIngredient })

      const stockMovements = await safeFetch("/api/stock-movements")
      dispatch({ type: "SET_STOCK_MOVEMENTS", payload: stockMovements })
    } catch (error) {
      console.error("Error updating stock:", error)
      throw error
    }
  }

  const addRecipe = async (recipeData: Omit<Recipe, "id" | "createdAt" | "lastUpdated" | "category" | "categoryName" | "ingredients" | "price" | "cost" | "status" | "prepTime" | "cookTime" | "difficulty" | "instructions" | "orderCount"> & { ingredients?: Array<{ ingredientId: number; quantity: number }>; preparationTime?: number; cookingTime?: number }) => {
    try {
      const response = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recipeData),
      })

      if (!response.ok) {
        let errorMessage = "Failed to create recipe"
        try {
          const errorText = await response.text()
          console.error("API Error Response:", errorText)

          if (errorText) {
            try {
              const errorData = JSON.parse(errorText)
              errorMessage = errorData.error || errorData.details || errorMessage
            } catch {
              errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`
            }
          } else {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`
          }
        } catch (parseError) {
          console.error("Error parsing error response:", parseError)
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const newRecipe = await response.json()
      dispatch({ type: "ADD_RECIPE", payload: normalizeRecipe(newRecipe) })
    } catch (error) {
      console.error("Error adding recipe:", error)
      throw error
    }
  }

  const updateRecipe = async (recipe: Recipe) => {
    try {
      const response = await fetch(`/api/recipes/${recipe.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recipe),
      })

      if (!response.ok) {
        let errorMessage = "Failed to update recipe"
        try {
          const errorText = await response.text()
          console.error("API Error Response:", errorText)

          if (errorText) {
            try {
              const errorData = JSON.parse(errorText)
              errorMessage = errorData.error || errorData.details || errorMessage
            } catch {
              errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`
            }
          } else {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`
          }
        } catch (parseError) {
          console.error("Error parsing error response:", parseError)
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const updatedRecipe = await response.json()
      dispatch({ type: "UPDATE_RECIPE", payload: normalizeRecipe(updatedRecipe) })
    } catch (error) {
      console.error("Error updating recipe:", error)
      throw error
    }
  }

  const deleteRecipe = async (id: number) => {
    try {
      const response = await fetch(`/api/recipes/${id}`, { method: "DELETE" })
      
      if (!response.ok) {
        let errorMessage = "Failed to delete recipe"
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.details || errorMessage
        } catch {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }
      
      dispatch({ type: "DELETE_RECIPE", payload: id })
    } catch (error) {
      console.error("Error deleting recipe:", error)
      throw error
    }
  }

  const addOrder = async (orderData: Omit<Order, "id" | "orderNumber" | "orderDate" | "clientName" | "items"> & { items?: Array<{ recipeId: number; quantity: number }> }) => {
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      })

      if (!response.ok) {
        let errorMessage = "Failed to create order"
        try {
          const errorText = await response.text()
          console.error("API Error Response:", errorText)

          if (errorText) {
            try {
              const errorData = JSON.parse(errorText)
              errorMessage = errorData.error || errorData.details || errorMessage
            } catch {
              errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`
            }
          } else {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`
          }
        } catch (parseError) {
          console.error("Error parsing error response:", parseError)
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const newOrder = await response.json()
      dispatch({ type: "ADD_ORDER", payload: normalizeOrder(newOrder) })
    } catch (error) {
      console.error("Error adding order:", error)
      throw error
    }
  }

  const updateOrder = async (order: Order) => {
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      })

      if (!response.ok) {
        let errorMessage = "Failed to update order"
        try {
          const errorText = await response.text()
          console.error("API Error Response:", errorText)

          if (errorText) {
            try {
              const errorData = JSON.parse(errorText)
              errorMessage = errorData.error || errorData.details || errorMessage
            } catch {
              errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`
            }
          } else {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`
          }
        } catch (parseError) {
          console.error("Error parsing error response:", parseError)
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const updatedOrder = await response.json()
      dispatch({ type: "UPDATE_ORDER", payload: normalizeOrder(updatedOrder) })
    } catch (error) {
      console.error("Error updating order:", error)
      throw error
    }
  }

  const deleteOrder = async (id: number) => {
    try {
      const response = await fetch(`/api/orders/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete order")
      dispatch({ type: "DELETE_ORDER", payload: id })
    } catch (error) {
      console.error("Error deleting order:", error)
      throw error
    }
  }

  const addCategory = async (categoryData: Omit<Category, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryData),
      })

      if (!response.ok) throw new Error("Failed to create category")

      const newCategory = await response.json()
      dispatch({ type: "ADD_CATEGORY", payload: newCategory })
    } catch (error) {
      console.error("Error adding category:", error)
      throw error
    }
  }

  const updateCategory = async (category: Category) => {
    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category),
      })

      if (!response.ok) throw new Error("Failed to update category")

      const updatedCategory = await response.json()
      dispatch({ type: "UPDATE_CATEGORY", payload: updatedCategory })
    } catch (error) {
      console.error("Error updating category:", error)
      throw error
    }
  }

  const deleteCategory = async (id: number) => {
    try {
      const response = await fetch(`/api/categories/${id}`, { method: "DELETE" })
      
      if (!response.ok) {
        let errorMessage = "Failed to delete category"
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.details || errorMessage
        } catch {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }
      
      const result = await response.json()
      dispatch({ type: "DELETE_CATEGORY", payload: id })
      
      // Rafraîchir les données si des éléments ont été réaffectés
      if (result.reassigned && (result.reassigned.ingredients > 0 || result.reassigned.recipes > 0)) {
        // Rafraîchir les ingrédients et recettes pour refléter les changements de catégorie
        const [ingredients, recipes] = await Promise.all([
          safeFetch("/api/ingredients"),
          safeFetch("/api/recipes")
        ])
        dispatch({ type: "SET_INGREDIENTS", payload: ingredients.map(normalizeIngredient) })
        dispatch({ type: "SET_RECIPES", payload: recipes.map(normalizeRecipe) })
      }
      
      return result
    } catch (error) {
      console.error("Error deleting category:", error)
      throw error
    }
  }

  const addSupplier = async (supplierData: Omit<Supplier, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await fetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplierData),
      })

      if (!response.ok) throw new Error("Failed to create supplier")

      const newSupplier = await response.json()
      dispatch({ type: "ADD_SUPPLIER", payload: newSupplier })
    } catch (error) {
      console.error("Error adding supplier:", error)
      throw error
    }
  }

  const updateSupplier = async (supplier: Supplier) => {
    try {
      const response = await fetch(`/api/suppliers/${supplier.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplier),
      })

      if (!response.ok) throw new Error("Failed to update supplier")

      const updatedSupplier = await response.json()
      dispatch({ type: "UPDATE_SUPPLIER", payload: updatedSupplier })
    } catch (error) {
      console.error("Error updating supplier:", error)
      throw error
    }
  }

  const deleteSupplier = async (id: number) => {
    try {
      const response = await fetch(`/api/suppliers/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete supplier")
      dispatch({ type: "DELETE_SUPPLIER", payload: id })
    } catch (error) {
      console.error("Error deleting supplier:", error)
      throw error
    }
  }

  const addClient = async (clientData: Omit<Client, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientData),
      })

      if (!response.ok) throw new Error("Failed to create client")

      const newClient = await response.json()
      dispatch({ type: "ADD_CLIENT", payload: newClient })
    } catch (error) {
      console.error("Error adding client:", error)
      throw error
    }
  }

  const updateClient = async (client: Client) => {
    try {
      const response = await fetch(`/api/clients/${client.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(client),
      })

      if (!response.ok) throw new Error("Failed to update client")

      const updatedClient = await response.json()
      dispatch({ type: "UPDATE_CLIENT", payload: updatedClient })
    } catch (error) {
      console.error("Error updating client:", error)
      throw error
    }
  }

  const deleteClient = async (id: number) => {
    try {
      const response = await fetch(`/api/clients/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete client")
      dispatch({ type: "DELETE_CLIENT", payload: id })
    } catch (error) {
      console.error("Error deleting client:", error)
      throw error
    }
  }

  const updateAlert = async (alert: Alert) => {
    try {
      const response = await fetch(`/api/alerts/${alert.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: alert.isRead }),
      })

      if (!response.ok) throw new Error("Failed to update alert")

      const updatedAlert = await response.json()
      dispatch({ type: "UPDATE_ALERT", payload: updatedAlert })
    } catch (error) {
      console.error("Error updating alert:", error)
      throw error
    }
  }

  const deleteAlert = async (id: number) => {
    try {
      const response = await fetch(`/api/alerts/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete alert")
      dispatch({ type: "DELETE_ALERT", payload: id })
    } catch (error) {
      console.error("Error deleting alert:", error)
      throw error
    }
  }

  const refreshData = async () => {
    dispatch({ type: "SET_LOADING", payload: true })

    try {
      const [ingredients, recipes, orders, stockMovements, alerts, categories, suppliers, clients] = await Promise.all([
        safeFetch("/api/ingredients"),
        safeFetch("/api/recipes"),
        safeFetch("/api/orders"),
        safeFetch("/api/stock-movements"),
        safeFetch("/api/alerts"),
        safeFetch("/api/categories"),
        safeFetch("/api/suppliers"),
        safeFetch("/api/clients"),
      ])

      dispatch({ type: "SET_INGREDIENTS", payload: ingredients })
      dispatch({ type: "SET_RECIPES", payload: recipes.map(normalizeRecipe) })
      dispatch({ type: "SET_ORDERS", payload: orders.map(normalizeOrder) })
      dispatch({ type: "SET_STOCK_MOVEMENTS", payload: stockMovements })
      dispatch({ type: "SET_ALERTS", payload: alerts })
      dispatch({ type: "SET_CATEGORIES", payload: categories })
      dispatch({ type: "SET_SUPPLIERS", payload: suppliers })
      dispatch({ type: "SET_CLIENTS", payload: clients })
    } catch (error) {
      console.error("Error refreshing data:", error)
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const contextValue: DataContextType = {
    ...state,
    dispatch,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    updateStock,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    addOrder,
    updateOrder,
    deleteOrder,
    addCategory,
    updateCategory,
    deleteCategory,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addClient,
    updateClient,
    deleteClient,
    updateAlert,
    deleteAlert,
    refreshData,
  }

  return <DataContext.Provider value={contextValue}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}

export function useIngredients() {
  const context = useData()
  return {
    ingredients: context.ingredients || [],
    stockMovements: context.stockMovements || [],
    loading: context.isLoading,
    addIngredient: context.addIngredient,
    updateIngredient: context.updateIngredient,
    deleteIngredient: context.deleteIngredient,
    updateStock: context.updateStock,
  }
}

export function useRecipes() {
  const context = useData()
  return {
    recipes: context.recipes || [],
    loading: context.isLoading,
    addRecipe: context.addRecipe,
    updateRecipe: context.updateRecipe,
    deleteRecipe: context.deleteRecipe,
  }
}

export function useOrders() {
  const context = useData()
  return {
    orders: context.orders || [],
    loading: context.isLoading,
    addOrder: context.addOrder,
    updateOrder: context.updateOrder,
    deleteOrder: context.deleteOrder,
  }
}

export function useCategories() {
  const context = useData()
  return {
    categories: context.categories || [],
    loading: context.isLoading,
    addCategory: context.addCategory,
    updateCategory: context.updateCategory,
    deleteCategory: context.deleteCategory,
  }
}

export function useSuppliers() {
  const context = useData()
  return {
    suppliers: context.suppliers || [],
    loading: context.isLoading,
    addSupplier: context.addSupplier,
    updateSupplier: context.updateSupplier,
    deleteSupplier: context.deleteSupplier,
  }
}

export function useClients() {
  const context = useData()
  return {
    clients: context.clients || [],
    loading: context.isLoading,
    addClient: context.addClient,
    updateClient: context.updateClient,
    deleteClient: context.deleteClient,
  }
}

export function useAlerts() {
  const context = useData()
  return {
    alerts: context.alerts || [],
    loading: context.isLoading,
    updateAlert: context.updateAlert,
    deleteAlert: context.deleteAlert,
    refreshData: context.refreshData,
  }
}

export function useStats() {
  const context = useData()

  const stats = {
    totalIngredients: context.ingredients?.length || 0,
    lowStockCount: context.ingredients?.filter((i) => i.status === "low" || i.status === "critical").length || 0,
    totalAlerts: context.alerts?.length || 0,
    criticalAlerts:
      context.alerts?.filter((a) => !a.isRead && (a.severity === "critical" || a.severity === "high")).length || 0,
    totalRecipes: context.recipes?.length || 0,
    activeRecipes: context.recipes?.filter((r) => r.status === "active").length || 0,
    totalOrders: context.orders?.length || 0,
    pendingOrders: context.orders?.filter((o) => o.status === "pending" || o.status === "confirmed").length || 0,
    monthlyRevenue: context.orders?.reduce((sum, order) => sum + order.totalAmount, 0) || 0,
    dailyRevenue:
      context.orders
        ?.filter((o) => {
          const today = new Date().toDateString()
          return new Date(o.orderDate).toDateString() === today
        })
        .reduce((sum, order) => sum + order.totalAmount, 0) || 0,
    totalProductions: 5,
    completedProductions: 3,
  }

  return {
    stats,
    loading: context.isLoading,
  }
}
