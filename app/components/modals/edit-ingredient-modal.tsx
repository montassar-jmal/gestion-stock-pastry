"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useIngredients, useCategories } from "@/contexts/data-context"
import { useToast } from "@/hooks/use-toast"

interface EditIngredientModalProps {
  isOpen: boolean
  onClose: () => void
  ingredient: any
}

export default function EditIngredientModal({ isOpen, onClose, ingredient }: EditIngredientModalProps) {
  const { updateIngredient, loading } = useIngredients()
  const { categories } = useCategories()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    unit: "",
    pricePerUnit: "",
    minStock: "",
    maxStock: "",
    currentStock: "",
  })

  useEffect(() => {
    if (ingredient) {
      setFormData({
        name: ingredient.name || "",
        category: ingredient.category || "",
        unit: ingredient.unit || "",
        pricePerUnit: ingredient.pricePerUnit?.toString() || "",
        minStock: ingredient.minStock?.toString() || "",
        maxStock: ingredient.maxStock?.toString() || "",
        currentStock: ingredient.currentStock?.toString() || "",
      })
    }
  }, [ingredient])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!ingredient) {
      toast({
        title: "Erreur",
        description: "Ingrédient non trouvé",
        variant: "destructive",
      })
      return
    }

    try {
      // Trouver la catégorie par son nom pour obtenir l'ID
      const selectedCategory = categories.find((cat) => cat.name === formData.category)
      const categoryId = selectedCategory?.id || ingredient.categoryId || 1

      // Préparer les données pour l'API
      const updateData = {
        id: ingredient.id,
        name: formData.name.trim(),
        quantity: Number.parseInt(formData.currentStock) || 0, // L'API attend 'quantity', pas 'currentStock'
        unit: formData.unit || ingredient.unit || "kg",
        unitCost: Number.parseFloat(formData.pricePerUnit) || 0, // L'API attend 'unitCost', pas 'pricePerUnit'
        minStock: Number.parseInt(formData.minStock) || 0,
        maxStock: Number.parseInt(formData.maxStock) || 100,
        categoryId: categoryId, // L'API attend 'categoryId', pas 'category'
        // Conserver les champs existants avec valeurs par défaut
        supplierId: ingredient.supplierId ?? null,
        expiryDate: ingredient.expiryDate ?? null,
        // Champs additionnels pour compatibilité
        currentStock: Number.parseInt(formData.currentStock) || 0,
        pricePerUnit: Number.parseFloat(formData.pricePerUnit) || 0,
        category: formData.category,
        categoryName: formData.category,
        status: ingredient.status || "ok",
        createdAt: ingredient.createdAt,
        lastUpdated: ingredient.lastUpdated || new Date(),
        updatedAt: ingredient.updatedAt || new Date(),
      }

      console.log("Updating ingredient:", updateData)

      await updateIngredient(updateData as any)
      
      toast({
        title: "Succès",
        description: "Ingrédient modifié avec succès",
      })
      
      onClose()
    } catch (error) {
      console.error("Failed to update ingredient:", error)
      toast({
        title: "Erreur",
        description: "Impossible de modifier l'ingrédient",
        variant: "destructive",
      })
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  if (!ingredient) {
    return null
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Modifier l'ingrédient</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom de l'ingrédient</Label>
            <Input id="name" value={formData.name} onChange={(e) => handleChange("name", e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Catégorie</Label>
              <Select value={formData.category} onValueChange={(value) => handleChange("category", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unit">Unité</Label>
              <Select value={formData.unit} onValueChange={(value) => handleChange("unit", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">Kilogrammes (kg)</SelectItem>
                  <SelectItem value="g">Grammes (g)</SelectItem>
                  <SelectItem value="l">Litres (l)</SelectItem>
                  <SelectItem value="ml">Millilitres (ml)</SelectItem>
                  <SelectItem value="unités">Unités</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricePerUnit">Prix unitaire (DT)</Label>
              <Input
                id="pricePerUnit"
                type="number"
                step="0.01"
                value={formData.pricePerUnit}
                onChange={(e) => handleChange("pricePerUnit", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentStock">Stock actuel</Label>
              <Input
                id="currentStock"
                type="number"
                value={formData.currentStock}
                onChange={(e) => handleChange("currentStock", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="minStock">Stock min</Label>
              <Input
                id="minStock"
                type="number"
                value={formData.minStock}
                onChange={(e) => handleChange("minStock", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxStock">Stock max</Label>
              <Input
                id="maxStock"
                type="number"
                value={formData.maxStock}
                onChange={(e) => handleChange("maxStock", e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Modification..." : "Modifier"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
