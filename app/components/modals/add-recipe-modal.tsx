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
import { Loader2, Plus, X, Image as ImageIcon } from "lucide-react"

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
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
    preparationTime: "",
    cookingTime: "",
    servings: "",
    imageUrl: "",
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

      // Récupérer la catégorie sélectionnée ou la première disponible
      const selectedCategoryId = formData.categoryId 
        ? Number.parseInt(formData.categoryId)
        : (categories && categories.length > 0 ? categories[0].id : 1)

      await addRecipe({
        name: formData.name || "",
        description: formData.description || undefined,
        preparationTime: formData.preparationTime ? Number.parseInt(formData.preparationTime) : 0,
        cookingTime: formData.cookingTime ? Number.parseInt(formData.cookingTime) : 0,
        servings: formData.servings ? Number.parseInt(formData.servings) : 1,
        categoryId: selectedCategoryId,
        imageUrl: formData.imageUrl || undefined,
        ingredients: ingredientsData.length > 0 ? ingredientsData : [],
      } as any)

      toast({
        title: "Succès",
        description: "Recette ajoutée avec succès",
      })

      setFormData({
        name: "",
        description: "",
        categoryId: "",
        preparationTime: "",
        cookingTime: "",
        servings: "",
        imageUrl: "",
      })
      setImagePreview(null)
      setSelectedFile(null)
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

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Vérifier le type de fichier
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un fichier image",
        variant: "destructive",
      })
      return
    }

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erreur",
        description: "L'image ne doit pas dépasser 5MB",
        variant: "destructive",
      })
      return
    }

    setSelectedFile(file)
    setUploadingImage(true)

    try {
      // Créer un FormData pour l'upload
      const uploadFormData = new FormData()
      uploadFormData.append("file", file)

      // Uploader l'image
      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Erreur lors de l'upload")
      }

      const result = await response.json()
      setFormData({ ...formData, imageUrl: result.imageUrl })
      setImagePreview(result.imageUrl)
    } catch (error: any) {
      console.error("Error uploading image:", error)
      toast({
        title: "Erreur",
        description: error?.message || "Impossible d'uploader l'image",
        variant: "destructive",
      })
      setSelectedFile(null)
    } finally {
      setUploadingImage(false)
    }
  }

  const removeImage = () => {
    setFormData({ ...formData, imageUrl: "" })
    setImagePreview(null)
    setSelectedFile(null)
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

          <div className="space-y-2">
            <Label htmlFor="image">Image</Label>
            <div className="space-y-2">
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={uploadingImage}
                className="cursor-pointer"
              />
              {uploadingImage && (
                <div className="flex items-center justify-center p-4 border rounded-lg bg-gray-50">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-500 mr-2" />
                  <span className="text-sm text-gray-600">Upload en cours...</span>
                </div>
              )}
              {imagePreview && !uploadingImage && (
                <div className="relative w-full h-48 border rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={imagePreview}
                    alt="Aperçu"
                    className="w-full h-full object-cover"
                    onError={() => {
                      setImagePreview(null)
                      setFormData({ ...formData, imageUrl: "" })
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    className="absolute top-2 right-2"
                    onClick={removeImage}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {!imagePreview && !uploadingImage && (
                <div className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <ImageIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Aucune image sélectionnée</p>
                    <p className="text-xs text-gray-400 mt-1">Cliquez sur "Choisir un fichier" ci-dessus</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Catégorie</Label>
            <Select
              value={formData.categoryId}
              onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories && categories.length > 0 ? (
                  categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="" disabled>
                    Aucune catégorie disponible
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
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
