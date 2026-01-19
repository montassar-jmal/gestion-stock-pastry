"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChefHat, Clock, Package, Edit, Trash2, Copy } from "lucide-react"
import { useRecipes, useIngredients } from "@/contexts/data-context"
import { useToast } from "@/hooks/use-toast"
import EditRecipeModal from "./edit-recipe-modal"

interface RecipeDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  recipeId: string | null
}

export default function RecipeDetailsModal({ isOpen, onClose, recipeId }: RecipeDetailsModalProps) {
  const { recipes, deleteRecipe, addRecipe } = useRecipes()
  const { ingredients } = useIngredients()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("overview")
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDuplicating, setIsDuplicating] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const recipe = recipes.find((r) => r.id === (typeof recipeId === 'string' ? Number.parseInt(recipeId) : recipeId))

  if (!recipe) return null

  const getIngredientDetails = (ingredientId: number | string) => {
    const id = typeof ingredientId === 'string' ? Number.parseInt(ingredientId) : ingredientId
    return ingredients.find((i) => i.id === id)
  }

  const calculateAvailablePortions = () => {
    let minPortions = Number.POSITIVE_INFINITY

    recipe.ingredients.forEach((recipeIngredient) => {
      const ingredient = getIngredientDetails(recipeIngredient.ingredientId)
      if (ingredient) {
        const quantityNeeded = Number(recipeIngredient.quantity)
        if (!Number.isFinite(quantityNeeded) || quantityNeeded <= 0) {
          minPortions = 0
          return
        }
        const availableStock = Number(ingredient.currentStock)
        if (!Number.isFinite(availableStock)) {
          minPortions = 0
          return
        }
        const availablePortions = Math.floor(availableStock / quantityNeeded)
        minPortions = Math.min(minPortions, availablePortions)
      }
    })

    return minPortions === Number.POSITIVE_INFINITY ? 0 : minPortions
  }

  const availablePortions = calculateAvailablePortions()

  // Calculer le coût réel basé sur les ingrédients
  const calculateActualCost = () => {
    let totalCost = 0
    recipe.ingredients.forEach((recipeIngredient) => {
      const ingredient = getIngredientDetails(recipeIngredient.ingredientId)
      if (ingredient) {
        const unitPrice = ingredient.unitPrice || ingredient.pricePerUnit || ingredient.unitCost || 0
        const quantity = Number(recipeIngredient.quantity) || 0
        totalCost += unitPrice * quantity
      }
    })
    return totalCost
  }

  const actualCost = calculateActualCost()
  const servings = Number(recipe.servings) || 1
  const costPerServing = servings > 0 ? actualCost / servings : actualCost
  
  // Utiliser le prix par portion si disponible, sinon utiliser le prix total divisé par les portions
  const pricePerServing = recipe.pricePerServing || (servings > 0 ? recipe.price / servings : recipe.price)
  const totalPrice = pricePerServing * servings
  
  // Calculer la marge basée sur le prix par portion
  const marginPercentage = pricePerServing > 0 ? ((pricePerServing - costPerServing) / pricePerServing) * 100 : 0
  const unitMargin = pricePerServing - costPerServing

  const handleDuplicate = async () => {
    if (!recipe) return

    setIsDuplicating(true)
    try {
      // Générer un nom unique pour la recette dupliquée
      let duplicatedName = `${recipe.name} (Copie)`
      let counter = 1
      
      // Vérifier si le nom existe déjà et générer un nom unique
      while (recipes.some((r) => r.name === duplicatedName)) {
        counter++
        duplicatedName = `${recipe.name} (Copie ${counter})`
      }
      
      // Trouver la catégorie par son nom pour obtenir l'ID
      const selectedCategory = recipe.categoryId || 1
      
      // Préparer les ingrédients
      const mappedIngredients = recipe.ingredients.map((ri) => ({
        ingredientId: typeof ri.ingredientId === 'string' ? Number.parseInt(ri.ingredientId) : ri.ingredientId,
        quantity: Number(ri.quantity) || 0,
        unit: ri.unit || 'kg',
      }))

      await addRecipe({
        name: duplicatedName,
        description: recipe.description || undefined,
        preparationTime: recipe.prepTime || recipe.preparationTime || 0,
        cookingTime: recipe.cookTime || 0,
        servings: recipe.servings || 1,
        categoryId: selectedCategory,
        imageUrl: recipe.imageUrl || undefined,
        ingredients: mappedIngredients,
      } as any)

      toast({
        title: "Succès",
        description: `Recette "${duplicatedName}" créée avec succès`,
      })
      
      // Ne pas fermer le modal, laisser l'utilisateur voir le résultat
    } catch (error: any) {
      console.error("Failed to duplicate recipe:", error)
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de dupliquer la recette",
        variant: "destructive",
      })
    } finally {
      setIsDuplicating(false)
    }
  }

  const handleEdit = () => {
    setIsEditModalOpen(true)
  }

  const handleDelete = async () => {
    const confirmMessage = `Êtes-vous sûr de vouloir supprimer la recette "${recipe.name}" ?\n\n` +
      `Cette action est irréversible. Si cette recette est utilisée dans des commandes, ` +
      `elle sera automatiquement retirée de ces commandes et les totaux seront recalculés.`
    
    if (!confirm(confirmMessage)) {
      return
    }

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/recipes/${recipe.id}`, { method: "DELETE" })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.details || "Impossible de supprimer la recette")
      }

      const result = await response.json()
      
      // Mettre à jour le contexte local
      await deleteRecipe(recipe.id)
      
      toast({
        title: "Succès",
        description: result.warning || "Recette supprimée avec succès",
        duration: result.warning ? 6000 : 3000,
      })
      onClose()
    } catch (error: any) {
      console.error("Failed to delete recipe:", error)
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de supprimer la recette",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ChefHat className="h-6 w-6" />
              <span>{recipe.name}</span>
              <Badge variant={recipe.status === "active" ? "default" : "secondary"}>
                {recipe.status === "active" ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleDuplicate}
                disabled={isDuplicating}
                title="Dupliquer la recette"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleEdit}
                title="Modifier la recette"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={handleDelete} 
                disabled={isDeleting}
                title="Supprimer la recette"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="ingredients">Ingrédients</TabsTrigger>
            <TabsTrigger value="analysis">Analyse</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[500px] mt-4">
            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Informations générales</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Catégorie:</span>
                      <Badge variant="outline">{recipe.category}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Portions:</span>
                      <span className="font-medium">{recipe.servings}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Temps de préparation:</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">{recipe.prepTime} min</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Temps de cuisson:</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">{recipe.cookTime} min</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Temps total:</span>
                      <span className="font-bold">{recipe.prepTime + recipe.cookTime} min</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Coûts et prix</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Coût de production:</span>
                      <span className="font-medium text-red-600">{actualCost.toFixed(2)}DT</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Prix de vente:</span>
                      <span className="font-medium text-green-600">{totalPrice.toFixed(2)}DT</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Marge unitaire:</span>
                      <span className="font-medium">{unitMargin.toFixed(2)}DT</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Marge (%):</span>
                      <span
                        className={`font-bold ${marginPercentage > 30 ? "text-green-600" : marginPercentage > 15 ? "text-yellow-600" : "text-red-600"}`}
                      >
                        {marginPercentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Coût par portion:</span>
                        <span className="font-medium">{costPerServing.toFixed(2)}DT</span>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-gray-600">Prix par portion:</span>
                        <span className="font-medium text-green-600">{pricePerServing.toFixed(2)}DT</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Disponibilité</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Package className="h-6 w-6 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-800">Portions disponibles</p>
                        <p className="text-sm text-blue-600">Basé sur le stock actuel</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{availablePortions}</div>
                      <div className="text-sm text-blue-600">portions</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="whitespace-pre-wrap text-gray-700">{recipe.instructions}</div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ingredients" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Liste des ingrédients</CardTitle>
                  <CardDescription>Pour {recipe.servings} portions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recipe.ingredients.map((recipeIngredient, index) => {
                      const ingredient = getIngredientDetails(recipeIngredient.ingredientId)
                      const available = ingredient ? ingredient.currentStock : 0
                      const needed = recipeIngredient.quantity
                      const isAvailable = available >= needed

                      return (
                        <div
                          key={index}
                          className={`flex items-center justify-between p-3 border-2 rounded-lg ${
                            isAvailable 
                              ? "border-green-300 bg-green-50" 
                              : "border-red-400 bg-red-100"
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-4 h-4 rounded-full ${isAvailable ? "bg-green-600" : "bg-red-600"}`} />
                            <div>
                              <p className={`font-semibold ${
                                isAvailable ? "text-green-900" : "text-red-900"
                              }`}>
                                {ingredient ? ingredient.name : "Ingrédient inconnu"}
                              </p>
                              <p className={`text-sm font-medium ${
                                isAvailable ? "text-green-700" : "text-red-700"
                              }`}>
                                {needed} {recipeIngredient.unit}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-sm ${isAvailable ? "text-green-600" : "text-red-600"}`}>
                              Stock: {available} {ingredient?.unit || recipeIngredient.unit}
                            </p>
                            {ingredient && (
                              <p className="text-xs text-gray-500">
                                {((needed * (ingredient.unitPrice || ingredient.pricePerUnit || ingredient.unitCost || 0))).toFixed(2)}DT
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analysis" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Analyse de rentabilité</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Marge bénéficiaire</span>
                        <span className="font-medium">{marginPercentage.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            marginPercentage > 30
                              ? "bg-green-500"
                              : marginPercentage > 15
                                ? "bg-yellow-500"
                                : "bg-red-500"
                          }`}
                          style={{ width: `${Math.min(marginPercentage, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Revenus (10 portions):</span>
                        <span className="font-medium text-green-600">{(pricePerServing * 10).toFixed(2)}DT</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Coûts (10 portions):</span>
                        <span className="font-medium text-red-600">{(costPerServing * 10).toFixed(2)}DT</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-gray-600">Bénéfice (10 portions):</span>
                        <span className="font-bold text-blue-600">
                          {(unitMargin * 10).toFixed(2)}DT
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Recommandations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {marginPercentage < 15 && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm font-medium text-red-800">Marge faible</p>
                          <p className="text-xs text-red-600">Considérez augmenter le prix ou optimiser les coûts</p>
                        </div>
                      )}

                      {availablePortions < 5 && (
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm font-medium text-yellow-800">Stock insuffisant</p>
                          <p className="text-xs text-yellow-600">Réapprovisionnement nécessaire pour production</p>
                        </div>
                      )}

                      {marginPercentage > 30 && availablePortions > 10 && (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-sm font-medium text-green-800">Recette optimale</p>
                          <p className="text-xs text-green-600">Bonne rentabilité et stock disponible</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>

      {/* Edit Recipe Modal */}
      <EditRecipeModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
        }}
        recipe={recipe}
      />
    </Dialog>
  )
}
