"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Heart, Star, ArrowRight, Package, Clock, Users } from "lucide-react"
import { useRecipes } from "@/contexts/data-context"
import Link from "next/link"
import Logo from "@/components/logo"

export default function HomePage() {
  const { recipes } = useRecipes()
  
  // Récupérer les produits populaires (actifs uniquement)
  const featuredProducts = recipes
    .filter((r) => r.status === "active")
    .slice(0, 6)
    .map((recipe) => ({
      ...recipe,
      pricePerServing: recipe.servings > 0 ? recipe.price / recipe.servings : recipe.price,
    }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50/20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200/50 shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Logo href="/" size="md" />
            <nav className="flex items-center gap-4">
              <Link href="/shop">
                <Button variant="ghost">Boutique</Button>
              </Link>
              <Link href="/shop/cart">
                <Button variant="outline" className="gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Panier
                </Button>
              </Link>
              <Link href="/admin">
                <Button variant="ghost">Admin</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-stone-900 mb-6">
            Bienvenue chez{" "}
            <span className="bg-gradient-to-r from-amber-800 to-amber-600 bg-clip-text text-transparent">
              Madame Daoud
            </span>
          </h2>
          <p className="text-xl text-stone-600 max-w-3xl mx-auto mb-8">
            Découvrez nos délicieuses créations artisanales préparées avec passion et des ingrédients de qualité supérieure
          </p>
          <Link href="/shop">
            <Button size="lg" className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white shadow-lg">
              Découvrir nos produits
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Produits populaires */}
        {featuredProducts.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-3xl font-bold text-stone-900">Nos Spécialités</h3>
              <Link href="/shop">
                <Button variant="ghost" className="gap-2">
                  Voir tout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer"
                >
                  <Link href={`/shop/product/${product.id}`}>
                    <div className="relative w-full h-64 bg-gradient-to-br from-amber-100 to-stone-100 overflow-hidden">
                      {product.imageUrl && product.imageUrl.startsWith("http") ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400">
                          <Package className="h-16 w-16 mb-2" />
                          <span className="text-sm">Aucune image</span>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-lg mb-2 line-clamp-1">{product.name}</h4>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {product.description || "Délicieuse création artisanale"}
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500">Prix</p>
                          <p className="text-xl font-bold text-green-600">
                            {product.pricePerServing.toFixed(2)} DT
                          </p>
                        </div>
                        <Button className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white">
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Voir
                        </Button>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Section À propos */}
        <section className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 mb-16">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-3xl font-bold text-stone-900 mb-4">À propos de nous</h3>
            <p className="text-lg text-stone-600 leading-relaxed">
              Chez Madame Daoud, nous créons des pâtisseries artisanales avec passion et dévouement.
              Chaque produit est préparé avec soin en utilisant uniquement les meilleurs ingrédients.
              Notre engagement envers la qualité et le goût authentique fait de nous votre choix de confiance.
            </p>
          </div>
        </section>
      </section>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-stone-200/50 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-stone-600">© 2024 Madame Daoud - Tous droits réservés</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

