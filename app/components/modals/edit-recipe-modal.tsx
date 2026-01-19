"use client"

import type React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, X } from "lucide-react"
import { useRecipes, useIngredients, useCategories } from "@/contexts/data-context"
import { toast } from "@/hooks/use-toast"

interface EditRecipeModalProps {
  isOpen: boolean
  onClose: () => void
  recipe: any
}

export default function EditRecipeModal({ isOpen, onClose, recipe }: EditRecipeModalProps) {
  const { updateRecipe } = useRecipes()
  const { ingredients } = useIngredients()
  const { categories } = useCategories()
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    instructions: "",
    prepTime: "",
    cookTime: "",
    servings: "",
    price: "",
    status: "active",
    ingredients: [] as Array<{
      ingredientId: string
      quantity: number
      unit: string
    }>,
  })

  useEffect(() => {
    if (recipe && isOpen) {
      setFormData({
        name: recipe.name || "",
        category: recipe.category || "",
        instructions: recipe.instructions || "",
        prepTime: recipe.prepTime?.toString() || "",
        cookTime: recipe.cookTime?.toString() || "",
        servings: recipe.servings?.toString() || "",
        price: recipe.price?.toString() || "",
        status: recipe.status || "active",
        ingredients: recipe.ingredients || [],
      })
    }
  }, [recipe, isOpen])

  const addIngredient = () => {
    setFormData({
      ...formData,
      ingredients: [
        ...formData.ingredients,
        {
          ingredientId: "",
          quantity: 0,
          unit: "kg",
        },
      ],
    })
  }

  const removeIngredient = (index: number) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index),
    })
  }

  const updateIngredient = (index: number, field: string, value: any) => {
    const updatedIngredients = [...formData.ingredients]
    updatedIngredients[index] = {
      ...updatedIngredients[index],
      [field]: value,
    }
    setFormData({
      ...formData,
      ingredients: updatedIngredients,
    })
  }

  const calculateTotalCost = () => {
    return formData.ingredients.reduce((total, recipeIngredient) => {
      const ingredientId = typeof recipeIngredient.ingredientId === 'string' ? Number.parseInt(recipeIngredient.ingredientId) : recipeIngredient.ingredientId
      const ingredient = ingredients.find((i) => i.id === ingredientId)
      if (ingredient) {
        return total + ingredient.pricePerUnit * recipeIngredient.quantity
      }
      return total
    }, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!recipe) return

    setLoading(true)
    try {
      const totalCost = calculateTotalCost()
      const price = Number.parseFloat(formData.price) || 0
      const margin = price > 0 ? ((price - totalCost) / price) * 100 : 0

      // Map ingredients to the correct format
      const mappedIngredients = formData.ingredients.map((ri) => {
        const ingredientId = typeof ri.ingredientId === 'string' ? Number.parseInt(ri.ingredientId) : ri.ingredientId
        const ingredient = ingredients.find((i) => i.id === ingredientId)
        return {
          ingredientId,
          ingredientName: ingredient?.name || '',
          quantity: ri.quantity,
          unit: ri.unit || ingredient?.unit || 'kg',
        }
      })

      // Trouver la catégorie par son nom pour obtenir l'ID
      const selectedCategory = categories?.find((cat) => cat.name === formData.category)
      const categoryId = selectedCategory?.id || recipe.categoryId || 1

      console.log("Updating recipe:", {
        recipeId: recipe.id,
        name: formData.name.trim(),
        categoryId,
        preparationTime: Number.parseInt(formData.prepTime) || 0,
        cookingTime: Number.parseInt(formData.cookTime) || 0,
        servings: Number.parseInt(formData.servings) || 1,
        price,
        cost: totalCost,
      })

      await updateRecipe({
        ...recipe,
        name: formData.name.trim(),
        category: formData.category,
        categoryName: formData.category,
        categoryId: categoryId,
        ingredients: mappedIngredients,
        instructions: formData.instructions.trim(),
        preparationTime: Number.parseInt(formData.prepTime) || 0, // L'API attend 'preparationTime'
        cookingTime: Number.parseInt(formData.cookTime) || 0, // L'API attend 'cookingTime'
        prepTime: Number.parseInt(formData.prepTime) || 0, // Pour compatibilité
        cookTime: Number.parseInt(formData.cookTime) || 0, // Pour compatibilité
        servings: Number.parseInt(formData.servings) || 1,
        cost: totalCost,
        price: price,
        status: formData.status as "active" | "inactive" | "draft",
        difficulty: recipe.difficulty || "medium",
        description: recipe.description || formData.instructions.trim(),
        createdAt: recipe.createdAt,
        lastUpdated: new Date(),
      } as any)

      toast({
        title: "Succès",
        description: "Recette modifiée avec succès",
      })

      onClose()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de modifier la recette",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (!recipe) return null

  const totalCost = calculateTotalCost()
  const price = Number.parseFloat(formData.price) || 0
  const margin = price > 0 ? ((price - totalCost) / price) * 100 : 0

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier la recette</DialogTitle>
          <DialogDescription>Modifiez les informations de la recette</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de la recette</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Catégorie</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((category) => (
                      <SelectItem key={category.id} value={category.name}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Times and Servings */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prepTime">Préparation (min)</Label>
                <Input
                  id="prepTime"
                  type="number"
                  min="0"
                  value={formData.prepTime}
                  onChange={(e) => setFormData({ ...formData, prepTime: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cookTime">Cuisson (min)</Label>
                <Input
                  id="cookTime"
                  type="number"
                  min="0"
                  value={formData.cookTime}
                  onChange={(e) => setFormData({ ...formData, cookTime: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="servings">Portions</Label>
                <Input
                  id="servings"
                  type="number"
                  min="1"
                  value={formData.servings}
                  onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Statut</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Ingredients */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Ingrédients</Label>
                <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un ingrédient
                </Button>
              </div>

              <div className="space-y-3">
                {formData.ingredients.map((ingredient, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="space-y-2">
                          <Label>Ingrédient</Label>
                          <Select
                            value={ingredient.ingredientId}
                            onValueChange={(value) => updateIngredient(index, "ingredientId", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner" />
                            </SelectTrigger>
                            <SelectContent>
                              {ingredients.map((ing) => (
                                <SelectItem key={ing.id} value={ing.id.toString()}>
                                  {ing.name} ({ing.currentStock} {ing.unit} disponible)
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Quantité</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={ingredient.quantity}
                            onChange={(e) =>
                              updateIngredient(index, "quantity", Number.parseFloat(e.target.value) || 0)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Unité</Label>
                          <Select
                            value={ingredient.unit}
                            onValueChange={(value) => updateIngredient(index, "unit", value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="kg">kg</SelectItem>
                              <SelectItem value="g">g</SelectItem>
                              <SelectItem value="L">L</SelectItem>
                              <SelectItem value="ml">ml</SelectItem>
                              <SelectItem value="pièce">pièce</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button type="button" variant="destructive" size="sm" onClick={() => removeIngredient(index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Cost Analysis */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3">Analyse des coûts</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label>Coût total calculé</Label>
                    <div className="text-lg font-semibold text-red-600">{totalCost.toFixed(2)}DT</div>
                  </div>
                  <div>
                    <Label htmlFor="price">Prix de vente (DT)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Marge bénéficiaire</Label>
                    <div
                      className={`text-lg font-semibold ${margin > 30 ? "text-green-600" : margin > 15 ? "text-yellow-600" : "text-red-600"}`}
                    >
                      {margin.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <Label>Bénéfice par portion</Label>
                    <div className="text-lg font-semibold text-blue-600">
                      {((price - totalCost) / (Number.parseInt(formData.servings) || 1)).toFixed(2)}DT
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <div className="space-y-2">
              <Label htmlFor="instructions">Instructions</Label>
              <Textarea
                id="instructions"
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                rows={4}
                placeholder="Décrivez les étapes de préparation..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Modification..." : "Modifier la recette"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
