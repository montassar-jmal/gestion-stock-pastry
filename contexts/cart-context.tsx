"use client"

import React, { createContext, useContext, useState, useEffect, useRef } from "react"
import { useToast } from "@/hooks/use-toast"

interface CartItem {
  recipeId: number
  name: string
  price: number
  quantity: number
  imageUrl?: string
  servings: number
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void
  removeItem: (recipeId: number) => void
  updateQuantity: (recipeId: number, quantity: number) => void
  clearCart: () => void
  total: number
  itemCount: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const { toast } = useToast()
  const isMountedRef = useRef(false)

  // Charger le panier depuis localStorage au montage
  useEffect(() => {
    const savedCart = localStorage.getItem("cart")
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (error) {
        console.error("Error loading cart from localStorage:", error)
      }
    }
    isMountedRef.current = true
  }, [])

  // Sauvegarder le panier dans localStorage à chaque changement
  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem("cart", JSON.stringify(items))
    }
  }, [items])

  const addItem = (item: Omit<CartItem, "quantity">, quantity: number = 1) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.recipeId === item.recipeId)
      if (existingItem) {
        // Utiliser requestAnimationFrame pour différer le toast après le rendu
        requestAnimationFrame(() => {
          toast({
            title: "Panier mis à jour",
            description: `Quantité de ${item.name} mise à jour`,
          })
        })
        return prevItems.map((i) =>
          i.recipeId === item.recipeId
            ? { ...i, quantity: i.quantity + quantity }
            : i
        )
      } else {
        requestAnimationFrame(() => {
          toast({
            title: "Ajouté au panier",
            description: `${quantity} x ${item.name} ajouté(s) au panier`,
          })
        })
        return [...prevItems, { ...item, quantity }]
      }
    })
  }

  const removeItem = (recipeId: number) => {
    setItems((prevItems) => {
      const item = prevItems.find((i) => i.recipeId === recipeId)
      requestAnimationFrame(() => {
        toast({
          title: "Retiré du panier",
          description: `${item?.name} retiré du panier`,
        })
      })
      return prevItems.filter((i) => i.recipeId !== recipeId)
    })
  }

  const updateQuantity = (recipeId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(recipeId)
      return
    }
    setItems((prevItems) =>
      prevItems.map((i) => (i.recipeId === recipeId ? { ...i, quantity } : i))
    )
  }

  const clearCart = () => {
    setItems([])
    requestAnimationFrame(() => {
      toast({
        title: "Panier vidé",
        description: "Tous les articles ont été retirés du panier",
      })
    })
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        total,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}

