"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Image as ImageIcon, Package, Plus, Minus, TrendingUp, TrendingDown } from "lucide-react"
import { useRecipes, useCategories, useIngredients } from "@/contexts/data-context"
import UpdateArticleStockModal from "./modals/update-article-stock-modal"
import { useToast } from "@/hooks/use-toast"

interface ArticleStock {
  id: number
  recipeId: number
  stockPieces: number
  minStock: number
  maxStock: number
}

export default function ArticlesStock() {
  const { recipes } = useRecipes()
  const { categories } = useCategories()
  const { ingredients } = useIngredients()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [articleStocks, setArticleStocks] = useState<ArticleStock[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRecipeId, setSelectedRecipeId] = useState<number | null>(null)

  // Charger le stock depuis l'API
  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const response = await fetch("/api/article-stock")
        if (response.ok) {
          const data = await response.json()
          setArticleStocks(data)
        }
      } catch (error) {
        console.error("Error fetching article stocks:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchStocks()
  }, [])

  // Calculer le coût et la marge pour chaque recette
  const enrichedRecipes = useMemo(() => {
    const getUnitPrice = (ingredient: any) => {
      const value = ingredient?.pricePerUnit ?? ingredient?.unitPrice ?? ingredient?.unitCost ?? 0
      return Number.isFinite(value) ? Number(value) : 0
    }

    return recipes.map((recipe) => {
      let totalCost = 0

      for (const recipeIngredient of recipe.ingredients) {
        const ingredient = ingredients.find((i) => i.id === recipeIngredient.ingredientId)
        if (ingredient) {
          const quantityNeeded = Number(recipeIngredient.quantity) || 0
          if (quantityNeeded > 0) {
            const cost = getUnitPrice(ingredient) * quantityNeeded
            totalCost += cost
          }
        }
      }

      const servings = Number(recipe.servings) || 1
      const costPerServing = servings > 0 ? totalCost / servings : totalCost
      const price = Number(recipe.price) || 0
      const pricePerServing = servings > 0 ? price / servings : price
      const margin = pricePerServing > 0 ? ((pricePerServing - costPerServing) / pricePerServing) * 100 : 0
      const marginAmount = pricePerServing - costPerServing

      return {
        ...recipe,
        totalCost,
        costPerServing,
        pricePerServing,
        margin,
        marginAmount,
      }
    })
  }, [recipes, ingredients])

  // Combiner les recettes avec leur stock
  const articlesWithStock = enrichedRecipes.map((recipe) => {
    const stock = articleStocks.find((s) => s.recipeId === recipe.id)
    return {
      ...recipe,
      stockPieces: stock?.stockPieces || 0,
      minStock: stock?.minStock || 0,
      maxStock: stock?.maxStock || 100,
      imageUrl: recipe.imageUrl || `/placeholder.jpg`,
    }
  })

  const filteredArticles = articlesWithStock.filter((article) => {
    const matchesSearch = article.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || article.categoryId.toString() === categoryFilter
    const matchesStatus = statusFilter === "all" || article.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  const recipeCategories = categories.filter((cat) =>
    recipes.some((recipe) => recipe.categoryId === cat.id)
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500 text-white">Actif</Badge>
      case "inactive":
        return <Badge className="bg-gray-500 text-white">Inactif</Badge>
      case "draft":
        return <Badge className="bg-yellow-500 text-white">Brouillon</Badge>
      default:
        return <Badge className="bg-gray-500 text-white">{status}</Badge>
    }
  }

  const stockStats = {
    total: articlesWithStock.length,
    active: articlesWithStock.filter((a) => a.status === "active").length,
    lowStock: articlesWithStock.filter((a) => a.stockPieces > 0 && a.stockPieces < 10).length,
    outOfStock: articlesWithStock.filter((a) => a.stockPieces === 0).length,
  }

  const handleStockUpdate = async () => {
    // Recharger le stock après mise à jour
    try {
      const response = await fetch("/api/article-stock")
      if (response.ok) {
        const data = await response.json()
        setArticleStocks(data)
      }
    } catch (error) {
      console.error("Error fetching article stocks:", error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{stockStats.total}</div>
            <p className="text-sm text-gray-600">Total Articles</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{stockStats.active}</div>
            <p className="text-sm text-gray-600">Actifs</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-600">{stockStats.lowStock}</div>
            <p className="text-sm text-gray-600">Stock Faible</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{stockStats.outOfStock}</div>
            <p className="text-sm text-gray-600">Rupture</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>Stock Articles</span>
              </CardTitle>
              <CardDescription>Gérez vos articles finis et suivez les niveaux de stock</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher un article..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actif</SelectItem>
                <SelectItem value="inactive">Inactif</SelectItem>
                <SelectItem value="draft">Brouillon</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredArticles.map((article, index) => (
              <Card
                key={article.id || `article-${index}`}
                className="overflow-hidden hover:shadow-lg transition-shadow duration-200"
              >
                <div className="relative w-full h-48 bg-gradient-to-br from-amber-100 to-stone-100 flex items-center justify-center overflow-hidden">
                  {article.imageUrl && article.imageUrl !== "/placeholder.jpg" && article.imageUrl.startsWith("http") ? (
                    <img
                      src={article.imageUrl}
                      alt={article.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none"
                        const parent = e.currentTarget.parentElement
                        if (parent) {
                          const placeholder = parent.querySelector(".image-placeholder")
                          if (placeholder) {
                            placeholder.classList.remove("hidden")
                          }
                        }
                      }}
                    />
                  ) : null}
                  {(!article.imageUrl || article.imageUrl === "/placeholder.jpg" || !article.imageUrl.startsWith("http")) && (
                    <div className="flex flex-col items-center justify-center text-gray-400 image-placeholder">
                      <ImageIcon className="h-16 w-16 mb-2" />
                      <span className="text-sm">Aucune image</span>
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    {getStatusBadge(article.status)}
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-1 line-clamp-1">{article.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{article.description || "Aucune description"}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs text-gray-500">Stock disponible</p>
                      <p className={`text-2xl font-bold ${article.stockPieces === 0 ? "text-red-600" : article.stockPieces < 10 ? "text-yellow-600" : "text-blue-600"}`}>
                        {article.stockPieces}
                      </p>
                      <p className="text-xs text-gray-500">pièces</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Prix de vente</p>
                      <p className="text-lg font-semibold text-green-600">{article.pricePerServing.toFixed(2)} DT</p>
                      <p className="text-xs text-gray-500">par portion</p>
                    </div>
                  </div>

                  {/* Informations de marge */}
                  <div className="mb-3 p-2 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">Coût de préparation:</span>
                      <span className="font-medium">{article.costPerServing.toFixed(2)} DT</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Marge:</span>
                      <div className="flex items-center gap-1">
                        <span className={`font-medium ${article.margin > 30 ? "text-green-600" : article.margin > 15 ? "text-orange-600" : "text-red-600"}`}>
                          {article.margin >= 0 ? `${article.margin.toFixed(1)}%` : "N/A"}
                        </span>
                        {article.marginAmount > 0 && (
                          <span className="text-gray-500">({article.marginAmount.toFixed(2)} DT)</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setSelectedRecipeId(article.id)}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Gérer
                    </Button>
                  </div>

                  <div className="pt-3 border-t">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Catégorie: {article.categoryName || "Non catégorisé"}</span>
                      <span>{article.servings} portions</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredArticles.length === 0 && (
              <div key="no-articles" className="col-span-full text-center py-12">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Aucun article trouvé</p>
                <p className="text-gray-400 text-sm mt-2">Essayez de modifier vos filtres de recherche</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modal de gestion du stock */}
      {selectedRecipeId !== null && (() => {
        const article = articlesWithStock.find((a) => a.id === selectedRecipeId)
        if (!article) return null
        return (
          <UpdateArticleStockModal
            isOpen={selectedRecipeId !== null}
            onClose={() => setSelectedRecipeId(null)}
            recipeId={selectedRecipeId}
            currentStock={article.stockPieces || 0}
            currentPrice={article.pricePerServing || 0}
            servings={article.servings || 1}
            onStockUpdated={handleStockUpdate}
          />
        )
      })()}
    </div>
  )
}

