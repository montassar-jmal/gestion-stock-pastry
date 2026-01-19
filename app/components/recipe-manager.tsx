"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import AddRecipeModal from "./modals/add-recipe-modal"
import RecipeDetailsModal from "./modals/recipe-details-modal"
import EditRecipeModal from "./modals/edit-recipe-modal"
import {
  ChefHat,
  Clock,
  Plus,
  Eye,
  Edit,
  Search,
  TrendingUp,
  TrendingDown,
  Filter,
  Users,
  Euro,
  AlertTriangle,
  CheckCircle,
} from "lucide-react"
import { useData, useIngredients, useRecipes } from "@/contexts/data-context"

export default function RecipeManager() {
  const data = useData()
  const { ingredients } = useIngredients()
  const { recipes } = useRecipes()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [showAddRecipe, setShowAddRecipe] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null)
  const [editingRecipe, setEditingRecipe] = useState<any>(null)

  // Calculate recipe costs and availability dynamically
  const enrichedRecipes = useMemo(() => {
    const getUnitPrice = (ingredient: any) => {
      const value = ingredient?.pricePerUnit ?? ingredient?.unitPrice ?? ingredient?.unitCost ?? 0
      return Number.isFinite(value) ? Number(value) : 0
    }

    return recipes.map((recipe) => {
      let totalCost = 0
      let canMake = true
      let maxPortions = Number.POSITIVE_INFINITY
      const ingredientDetails = []

      for (const recipeIngredient of recipe.ingredients) {
        const ingredient = ingredients.find((i) => i.id === recipeIngredient.ingredientId)
        if (ingredient) {
          const quantityNeeded = Number(recipeIngredient.quantity) || 0
          if (quantityNeeded > 0) {
            const cost = getUnitPrice(ingredient) * quantityNeeded
            totalCost += cost

            const availableStock = Number(ingredient.currentStock) || 0
            const availablePortions = Math.floor(availableStock / quantityNeeded)
            if (availablePortions < 1) {
              canMake = false
            }
            maxPortions = Math.min(maxPortions, availablePortions)

            ingredientDetails.push({
              ...recipeIngredient,
              ingredient,
              cost,
              available: availableStock >= quantityNeeded,
              availablePortions,
            })
          } else {
            // Quantité nulle ou invalide
            canMake = false
            maxPortions = 0
          }
        } else {
          canMake = false
          maxPortions = 0
          ingredientDetails.push({
            ...recipeIngredient,
            ingredient: null,
            cost: 0,
            available: false,
            availablePortions: 0,
          })
        }
      }

      const servings = Number(recipe.servings) || 1
      const costPerServing = servings > 0 ? totalCost / servings : totalCost
      const suggestedPrice = costPerServing * 2.5 // 150% margin
      const price = Number(recipe.price) || 0
      // Calculer la marge basée sur le prix par portion
      const pricePerServing = servings > 0 ? price / servings : price
      const actualMargin = pricePerServing > 0 ? ((pricePerServing - costPerServing) / pricePerServing) * 100 : 0
      const cost = Number(recipe.cost) || 0
      const costTrend = totalCost > cost ? "up" : totalCost < cost ? "down" : "stable"

      return {
        ...recipe,
        actualCost: totalCost,
        costPerServing,
        suggestedPrice,
        actualMargin,
        canMake,
        maxPortions: maxPortions === Number.POSITIVE_INFINITY ? 0 : maxPortions,
        ingredientDetails,
        costTrend,
      }
    })
  }, [recipes, ingredients])

  const filteredRecipes = enrichedRecipes.filter((recipe) => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || recipe.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const categories = [...new Set(recipes.map((r) => r.category))]

  const recipeStats = {
    total: enrichedRecipes.length,
    available: enrichedRecipes.filter((r) => r.canMake).length,
    profitable: enrichedRecipes.filter((r) => r.actualMargin > 30).length,
    needsAttention: enrichedRecipes.filter((r) => !r.canMake || r.actualMargin < 20).length,
  }

  const handleViewRecipe = (recipeId: string) => {
    setSelectedRecipe(recipeId)
  }

  const handleEditRecipe = (recipe: any) => {
    setEditingRecipe(recipe)
  }

  const handleCloseModals = () => {
    setSelectedRecipe(null)
    setEditingRecipe(null)
    setShowAddRecipe(false)
    // Force re-render to show updated data
    setTimeout(() => {
      window.dispatchEvent(new Event("recipe-updated"))
    }, 100)
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{recipeStats.total}</div>
            <p className="text-sm text-gray-600">Total recettes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{recipeStats.available}</div>
            <p className="text-sm text-gray-600">Disponibles</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{recipeStats.profitable}</div>
            <p className="text-sm text-gray-600">Rentables</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{recipeStats.needsAttention}</div>
            <p className="text-sm text-gray-600">À surveiller</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <ChefHat className="h-5 w-5" />
                <span>Gestion des Recettes</span>
              </CardTitle>
              <CardDescription>Gérez vos recettes avec calcul de coûts en temps réel</CardDescription>
            </div>
            <Button onClick={() => setShowAddRecipe(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle Recette
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher une recette..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filtrer par catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes catégories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Recipes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRecipes.map((recipe) => (
              <Card key={recipe.id} className={`relative ${!recipe.canMake ? "opacity-75" : ""}`}>
                <CardContent className="p-4">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{recipe.name}</h3>
                      <Badge variant="secondary">{recipe.category}</Badge>
                    </div>
                    <div className="flex items-center space-x-1">
                      {recipe.canMake ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                      )}
                    </div>
                  </div>

                  {/* Cost Analysis */}
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>Coût total ({recipe.servings} portions):</span>
                      <div className="flex items-center space-x-1">
                        <span className="font-medium">{recipe.actualCost.toFixed(2)}DT</span>
                        {recipe.costTrend === "up" && <TrendingUp className="h-3 w-3 text-red-500" />}
                        {recipe.costTrend === "down" && <TrendingDown className="h-3 w-3 text-green-500" />}
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Par portion:</span>
                      <span className="font-medium">{recipe.costPerServing.toFixed(2)}DT</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Prix suggéré:</span>
                      <span className="font-medium text-green-600">{recipe.suggestedPrice.toFixed(2)}DT</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Marge actuelle:</span>
                      <span
                        className={`font-medium ${recipe.actualMargin > 30 ? "text-green-600" : recipe.actualMargin > 15 ? "text-orange-600" : recipe.actualMargin > 0 ? "text-yellow-600" : "text-red-600"}`}
                      >
                        {recipe.actualMargin >= 0 && recipe.price > 0 ? `${recipe.actualMargin.toFixed(1)}%` : recipe.price === 0 ? "Prix non défini" : "0.0%"}
                      </span>
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Disponibilité:</span>
                      <span className={`font-medium ${recipe.canMake ? "text-green-600" : "text-red-600"}`}>
                        {recipe.canMake ? `${recipe.maxPortions} portions` : "Indisponible"}
                      </span>
                    </div>
                    {!recipe.canMake && <p className="text-xs text-red-600">Ingrédients manquants</p>}
                  </div>

                  {/* Recipe Info */}
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{recipe.prepTime + recipe.cookTime}min</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="h-4 w-4" />
                      <span>{recipe.servings}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Euro className="h-4 w-4" />
                      <span>{recipe.price.toFixed(2)}DT</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={() => handleViewRecipe(recipe.id.toString())}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Voir
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={() => handleEditRecipe(recipe)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Modifier
                    </Button>
                  </div>

                  {/* Ingredient Status */}
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Ingrédients:</p>
                    <div className="flex flex-wrap gap-1">
                      {recipe.ingredientDetails.slice(0, 3).map((detail, index) => (
                        <Badge 
                          key={index} 
                          className={`text-xs font-semibold px-2 py-1 ${
                            detail.available 
                              ? "bg-green-100 text-green-800 border-2 border-green-300" 
                              : "bg-red-100 text-red-800 border-2 border-red-400"
                          }`}
                        >
                          {detail.ingredient?.name || "Inconnu"}
                        </Badge>
                      ))}
                      {recipe.ingredientDetails.length > 3 && (
                        <Badge variant="outline" className="text-xs font-semibold border-2 border-gray-300 text-gray-700">
                          +{recipe.ingredientDetails.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredRecipes.length === 0 && (
            <div className="text-center py-8">
              <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucune recette trouvée</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <AddRecipeModal isOpen={showAddRecipe} onClose={handleCloseModals} />

      <RecipeDetailsModal isOpen={selectedRecipe !== null} onClose={handleCloseModals} recipeId={selectedRecipe} />

      <EditRecipeModal isOpen={editingRecipe !== null} onClose={handleCloseModals} recipe={editingRecipe} />
    </div>
  )
}
