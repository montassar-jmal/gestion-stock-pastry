"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useRecipes, useIngredients, useCategories } from "@/contexts/data-context"
import { Loader2, Plus, X } from "lucide-react"

interface AddRecipeModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function AddRecipeModal({ isOpen, onClose }: AddRecipeModalProps) {
  const { toast } = useToast()
  const { addRecipe } = useRecipes()
  const { ingredients } = useIngredients()
  const { categories } = useCategories()

  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    preparationTime: "",
    cookingTime: "",
    servings: "",
  })

  const [recipeIngredients, setRecipeIngredients] = useState<Array<{ ingredientId: string; quantity: string }>>([
    { ingredientId: "", quantity: "" },
  ])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)

    try {
      const ingredientsData = recipeIngredients
        .filter((ri) => ri.ingredientId && ri.quantity)
        .map((ri) => ({
          ingredientId: Number.parseInt(ri.ingredientId),
          quantity: Number.parseFloat(ri.quantity),
        }))

      // Récupérer la première catégorie si disponible
      const defaultCategoryId = categories && categories.length > 0 ? categories[0].id : 1

      await addRecipe({
        name: formData.name || "",
        description: formData.description || undefined,
        preparationTime: formData.preparationTime ? Number.parseInt(formData.preparationTime) : 0,
        cookingTime: formData.cookingTime ? Number.parseInt(formData.cookingTime) : 0,
        servings: formData.servings ? Number.parseInt(formData.servings) : 1,
        categoryId: defaultCategoryId,
        ingredients: ingredientsData.length > 0 ? ingredientsData : [],
      } as any)

      toast({
        title: "Succès",
        description: "Recette ajoutée avec succès",
      })

      setFormData({
        name: "",
        description: "",
        preparationTime: "",
        cookingTime: "",
        servings: "",
      })
      setRecipeIngredients([{ ingredientId: "", quantity: "" }])
      onClose()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la recette",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const addIngredientRow = () => {
    setRecipeIngredients([...recipeIngredients, { ingredientId: "", quantity: "" }])
  }

  const removeIngredientRow = (index: number) => {
    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== index))
  }

  const updateIngredient = (index: number, field: string, value: string) => {
    const updated = [...recipeIngredients]
    updated[index] = { ...updated[index], [field]: value }
    setRecipeIngredients(updated)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ajouter une recette</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Croissants"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description de la recette..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="prepTime">Temps préparation (min)</Label>
              <Input
                id="prepTime"
                type="number"
                value={formData.preparationTime}
                onChange={(e) => setFormData({ ...formData, preparationTime: e.target.value })}
                placeholder="30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cookTime">Temps cuisson (min)</Label>
              <Input
                id="cookTime"
                type="number"
                value={formData.cookingTime}
                onChange={(e) => setFormData({ ...formData, cookingTime: e.target.value })}
                placeholder="20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="servings">Portions</Label>
              <Input
                id="servings"
                type="number"
                value={formData.servings}
                onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
                placeholder="12"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Ingrédients</Label>
              <Button type="button" size="sm" variant="outline" onClick={addIngredientRow}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
            </div>

            <div className="space-y-2">
              {recipeIngredients.map((ri, index) => (
                <div key={index} className="flex gap-2">
                  <Select
                    value={ri.ingredientId}
                    onValueChange={(value) => updateIngredient(index, "ingredientId", value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Sélectionner un ingrédient" />
                    </SelectTrigger>
                    <SelectContent>
                      {ingredients?.map((ing) => (
                        <SelectItem key={ing.id} value={ing.id.toString()}>
                          {ing.name} ({ing.unit})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    type="number"
                    step="0.01"
                    value={ri.quantity}
                    onChange={(e) => updateIngredient(index, "quantity", e.target.value)}
                    placeholder="Quantité"
                    className="w-32"
                  />

                  {recipeIngredients.length > 1 && (
                    <Button type="button" size="sm" variant="ghost" onClick={() => removeIngredientRow(index)}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Ajouter
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
