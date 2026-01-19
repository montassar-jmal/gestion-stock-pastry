"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, ShoppingCart, Plus, Minus, Heart, Star, Clock, Users } from "lucide-react"
import { useRecipes } from "@/contexts/data-context"
import { useCart } from "@/contexts/cart-context"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import Logo from "@/components/logo"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { recipes } = useRecipes()
  const { addItem } = useCart()
  const { toast } = useToast()
  const [quantity, setQuantity] = useState(1)

  const productId = Number.parseInt(params.id as string)
  const product = recipes.find((r) => r.id === productId)

  const pricePerServing = product
    ? product.servings > 0
      ? product.price / product.servings
      : product.price
    : 0

  const handleAddToCart = () => {
    if (!product) return
    
    addItem(
      {
        recipeId: product.id,
        name: product.name,
        price: pricePerServing,
        imageUrl: product.imageUrl,
        servings: product.servings,
      },
      quantity
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-4">Produit introuvable</p>
          <Link href="/shop">
            <Button>Retour à la boutique</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50/20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200/50 shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Logo href="/shop" size="md" />
            <div className="flex items-center gap-4">
              <Link href="/shop/cart">
                <Button variant="outline" className="gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Panier
                </Button>
              </Link>
              <Link href="/admin">
                <Button variant="ghost">Admin</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Link href="/shop">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à la boutique
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image */}
          <Card className="overflow-hidden">
            <div className="relative w-full h-96 bg-gradient-to-br from-amber-100 to-stone-100">
              {product.imageUrl && product.imageUrl.startsWith("http") ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <ShoppingCart className="h-24 w-24 mb-4" />
                  <span className="text-lg">Aucune image</span>
                </div>
              )}
            </div>
          </Card>

          {/* Détails */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
                <Badge className="bg-green-500 text-white">Disponible</Badge>
              </div>
              <p className="text-gray-600 text-lg mb-4">{product.description || "Délicieuse création artisanale"}</p>
            </div>

            {/* Prix */}
            <div className="p-6 bg-gradient-to-r from-amber-50 to-stone-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Prix</p>
              <p className="text-4xl font-bold text-green-600 mb-2">
                {pricePerServing.toFixed(2)} DT
              </p>
              {product.servings > 1 && (
                <p className="text-sm text-gray-500">par portion ({product.servings} portions au total)</p>
              )}
            </div>

            {/* Informations */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="h-5 w-5" />
                    <div>
                      <p className="text-xs">Temps de préparation</p>
                      <p className="font-semibold">{product.prepTime || 0} min</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="h-5 w-5" />
                    <div>
                      <p className="text-xs">Portions</p>
                      <p className="font-semibold">{product.servings}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quantité et Ajout au panier */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Quantité</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Button
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white text-lg py-6"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Ajouter au panier - {(pricePerServing * quantity).toFixed(2)} DT
              </Button>
            </div>

            {/* Ingrédients */}
            {product.ingredients && product.ingredients.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">Ingrédients</h3>
                  <ul className="space-y-2">
                    {product.ingredients.map((ing, index) => (
                      <li key={index} className="text-sm text-gray-600">
                        • {ing.ingredientName || ing.name} - {ing.quantity} {ing.unit}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

