"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, ShoppingCart, Heart, Star } from "lucide-react"
import { useRecipes, useCategories } from "@/contexts/data-context"
import { useCart } from "@/contexts/cart-context"
import Link from "next/link"
import Image from "next/image"
import NavigationHeader from "@/app/components/navigation-header"

export default function ShopPage() {
  const { recipes } = useRecipes()
  const { categories } = useCategories()
  const { addItem } = useCart()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [sortBy, setSortBy] = useState("name")

  // Filtrer les recettes actives uniquement
  const activeRecipes = recipes.filter((recipe) => recipe.status === "active")

  // Enrichir avec les informations de prix par portion
  const products = useMemo(() => {
    return activeRecipes.map((recipe) => {
      // Trouver l'ID de la catégorie si elle n'est pas définie
      let categoryId = recipe.categoryId
      if (!categoryId && recipe.category) {
        const foundCategory = categories.find(c => c.name === recipe.category || c.name === recipe.categoryName)
        categoryId = foundCategory?.id
      }
      
      return {
        ...recipe,
        pricePerServing: recipe.servings > 0 ? recipe.price / recipe.servings : recipe.price,
        categoryId: categoryId || 0,
      }
    })
  }, [activeRecipes, categories])

  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
      
      // Vérifier la catégorie
      if (categoryFilter === "all") {
        return matchesSearch
      }
      
      // Comparer par ID
      const productCategoryId = Number(product.categoryId) || 0
      const filterCategoryId = Number(categoryFilter) || 0
      
      if (productCategoryId === filterCategoryId && productCategoryId > 0) {
        return matchesSearch
      }
      
      // Fallback: comparer par nom de catégorie
      const selectedCategory = categories.find((cat) => cat.id.toString() === categoryFilter || cat.id === filterCategoryId)
      if (selectedCategory) {
        const productCategoryName = product.category || product.categoryName || ""
        if (productCategoryName === selectedCategory.name) {
          return matchesSearch
        }
      }
      
      return false
    })

    // Trier
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.pricePerServing - b.pricePerServing
        case "price-desc":
          return b.pricePerServing - a.pricePerServing
        case "name":
        default:
          return a.name.localeCompare(b.name)
      }
    })

    return filtered
  }, [products, searchTerm, categoryFilter, sortBy, categories])

  const recipeCategories = categories.filter((cat) =>
    products.some((product) => product.categoryId === cat.id)
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50/20">
      <NavigationHeader />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Nos Délicieuses Créations
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Découvrez notre sélection de pâtisseries artisanales préparées avec passion et des ingrédients de qualité
          </p>
        </div>

        {/* Filtres */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher un produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les catégories</SelectItem>
                {recipeCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nom (A-Z)</SelectItem>
                <SelectItem value="price-asc">Prix croissant</SelectItem>
                <SelectItem value="price-desc">Prix décroissant</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Grille de produits */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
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
                      <ShoppingCart className="h-16 w-16 mb-2" />
                      <span className="text-sm">Aucune image</span>
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-green-500 text-white">Disponible</Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2 line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2 min-h-[2.5rem]">
                    {product.description || "Délicieuse création artisanale"}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Prix</p>
                      <p className="text-xl font-bold text-green-600">
                        {product.pricePerServing.toFixed(2)} DT
                      </p>
                      {product.servings > 1 && (
                        <p className="text-xs text-gray-400">par portion</p>
                      )}
                    </div>
                    <Button 
                      className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white"
                      onClick={(e) => {
                        e.preventDefault()
                        addItem({
                          recipeId: product.id,
                          name: product.name,
                          price: product.pricePerServing,
                          imageUrl: product.imageUrl,
                          servings: product.servings,
                        }, 1)
                      }}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Ajouter
                    </Button>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Aucun produit trouvé</p>
            <p className="text-gray-400 text-sm mt-2">
              Essayez de modifier vos critères de recherche
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

