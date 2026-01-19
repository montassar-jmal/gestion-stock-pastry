"use client"

import type React from "react"

import { useState } from "react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package, TrendingUp, TrendingDown } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface InventoryAdjustmentModalProps {
  isOpen: boolean
  onClose: () => void
  onAdjustmentAdded?: (adjustment: any) => void
}

export default function InventoryAdjustmentModal({
  isOpen,
  onClose,
  onAdjustmentAdded,
}: InventoryAdjustmentModalProps) {
  const [formData, setFormData] = useState({
    ingredientId: "",
    adjustmentType: "",
    quantity: "",
    reason: "",
    notes: "",
  })

  // Données simulées des ingrédients
  const availableIngredients = [
    { id: "1", name: "Farine T55", currentStock: 25.5, unit: "kg", minStock: 10 },
    { id: "2", name: "Beurre AOP", currentStock: 8.2, unit: "kg", minStock: 5 },
    { id: "3", name: "Œufs frais", currentStock: 120, unit: "unités", minStock: 50 },
    { id: "4", name: "Sucre blanc", currentStock: 15.8, unit: "kg", minStock: 10 },
    { id: "5", name: "Chocolat noir 70%", currentStock: 3.2, unit: "kg", minStock: 2 },
  ]

  const adjustmentTypes = [
    { value: "increase", label: "Augmentation", icon: TrendingUp, color: "text-green-600" },
    { value: "decrease", label: "Diminution", icon: TrendingDown, color: "text-red-600" },
  ]

  const adjustmentReasons = [
    "Inventaire physique",
    "Produit endommagé",
    "Produit périmé",
    "Erreur de saisie",
    "Vol/Perte",
    "Échantillon/Test",
    "Retour fournisseur",
    "Autre",
  ]

  const selectedIngredient = availableIngredients.find((i) => i.id === formData.ingredientId)
  const selectedAdjustmentType = adjustmentTypes.find((t) => t.value === formData.adjustmentType)

  const calculateNewStock = () => {
    if (!selectedIngredient || !formData.quantity || !formData.adjustmentType) return null

    const adjustment = Number.parseFloat(formData.quantity)
    const currentStock = selectedIngredient.currentStock

    if (formData.adjustmentType === "increase") {
      return currentStock + adjustment
    } else {
      return Math.max(0, currentStock - adjustment)
    }
  }

  const newStock = calculateNewStock()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedIngredient) return

    // Vérification si la diminution ne rend pas le stock négatif
    if (formData.adjustmentType === "decrease" && newStock !== null && newStock < 0) {
      toast({
        title: "Erreur",
        description: "La quantité à diminuer est supérieure au stock disponible.",
        variant: "destructive",
      })
      return
    }

    try {
      const adjustmentData = {
        id: Date.now(),
        ingredient: selectedIngredient,
        adjustmentType: formData.adjustmentType,
        quantity: Number.parseFloat(formData.quantity),
        previousStock: selectedIngredient.currentStock,
        newStock: newStock,
        reason: formData.reason,
        notes: formData.notes,
        created_at: new Date().toISOString(),
      }

      console.log("Nouvel ajustement d'inventaire:", adjustmentData)

      toast({
        title: "Ajustement effectué",
        description: `Stock de ${selectedIngredient.name} ${formData.adjustmentType === "increase" ? "augmenté" : "diminué"} de ${formData.quantity} ${selectedIngredient.unit}.`,
      })

      if (onAdjustmentAdded) {
        onAdjustmentAdded(adjustmentData)
      }

      setFormData({
        ingredientId: "",
        adjustmentType: "",
        quantity: "",
        reason: "",
        notes: "",
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'effectuer l'ajustement d'inventaire.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Package className="h-5 w-5 mr-2" />
            Ajustement d'Inventaire
          </DialogTitle>
          <DialogDescription>Effectuez un ajustement manuel du stock d'un ingrédient.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 py-4">
            {/* Sélection de l'ingrédient */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Ingrédient à ajuster</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="ingredientId">Ingrédient</Label>
                  <Select
                    value={formData.ingredientId}
                    onValueChange={(value) => setFormData({ ...formData, ingredientId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un ingrédient" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableIngredients.map((ingredient) => (
                        <SelectItem key={ingredient.id} value={ingredient.id}>
                          <div className="flex items-center justify-between w-full">
                            <span>{ingredient.name}</span>
                            <div className="flex items-center space-x-2 ml-4">
                              <Badge variant="outline">
                                {ingredient.currentStock} {ingredient.unit}
                              </Badge>
                              {ingredient.currentStock <= ingredient.minStock && (
                                <AlertTriangle className="h-4 w-4 text-red-500" />
                              )}
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedIngredient && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="font-medium">Stock actuel</p>
                        <p className="text-blue-600">
                          {selectedIngredient.currentStock} {selectedIngredient.unit}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium">Stock minimum</p>
                        <p className="text-gray-600">
                          {selectedIngredient.minStock} {selectedIngredient.unit}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium">Statut</p>
                        {selectedIngredient.currentStock <= selectedIngredient.minStock ? (
                          <Badge className="bg-red-600 text-white font-semibold px-2 py-1 border-2 border-red-700">Stock faible</Badge>
                        ) : (
                          <Badge className="bg-green-600 text-white font-semibold px-2 py-1 border-2 border-green-700">Stock OK</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Type d'ajustement */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Type d'ajustement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="adjustmentType">Type</Label>
                    <Select
                      value={formData.adjustmentType}
                      onValueChange={(value) => setFormData({ ...formData, adjustmentType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner le type" />
                      </SelectTrigger>
                      <SelectContent>
                        {adjustmentTypes.map((type) => {
                          const Icon = type.icon
                          return (
                            <SelectItem key={type.value} value={type.value}>
                              <div className="flex items-center">
                                <Icon className={`h-4 w-4 mr-2 ${type.color}`} />
                                {type.label}
                              </div>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="quantity">Quantité</Label>
                    <Input
                      id="quantity"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {newStock !== null && selectedIngredient && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Nouveau stock:</span>
                      <div className="flex items-center space-x-2">
                        <Badge
                          className={
                            newStock <= selectedIngredient.minStock
                              ? "bg-red-600 text-white font-semibold px-2 py-1 border-2 border-red-700"
                              : "bg-green-600 text-white font-semibold px-2 py-1 border-2 border-green-700"
                          }
                        >
                          {newStock.toFixed(2)} {selectedIngredient.unit}
                        </Badge>
                        {selectedAdjustmentType && (
                          <selectedAdjustmentType.icon className={`h-4 w-4 ${selectedAdjustmentType.color}`} />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Raison et notes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Justification</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="reason">Raison</Label>
                  <Select
                    value={formData.reason}
                    onValueChange={(value) => setFormData({ ...formData, reason: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une raison" />
                    </SelectTrigger>
                    <SelectContent>
                      {adjustmentReasons.map((reason) => (
                        <SelectItem key={reason} value={reason}>
                          {reason}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="notes">Notes complémentaires</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    placeholder="Détails supplémentaires sur l'ajustement..."
                  />
                </div>
              </CardContent>
            </Card>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit">Effectuer l'ajustement</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
