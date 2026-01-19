"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { useRecipes, useIngredients } from "@/contexts/data-context"
import { Calculator, TrendingUp } from "lucide-react"

interface CostCalculatorModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function CostCalculatorModal({ isOpen, onClose }: CostCalculatorModalProps) {
  const { recipes } = useRecipes()
  const { ingredients } = useIngredients()

  const [selectedRecipe, setSelectedRecipe] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [margin, setMargin] = useState("30")

  const calculateCosts = () => {
    const recipe = recipes?.find((r) => r.id.toString() === selectedRecipe)
    if (!recipe) return null

    const baseIngredientsCost =
      recipe.ingredients?.reduce((sum, ing) => {
        // Support both API formats: ingredientId or id
        const ingredientId = ing.ingredientId || ing.id
        const ingredient = ingredients?.find((i) => i.id === ingredientId)
        const unitCost = ingredient?.unitCost || ingredient?.pricePerUnit || ingredient?.unitPrice || 0
        return sum + unitCost * ing.quantity
      }, 0) || 0

    const totalIngredientsCost = baseIngredientsCost * Number.parseFloat(quantity)
    const laborCost = 5 * Number.parseFloat(quantity) // 5DT par unité
    const overheadCost = 2 * Number.parseFloat(quantity) // 2DT par unité
    const totalCost = totalIngredientsCost + laborCost + overheadCost

    const marginPercentage = Number.parseFloat(margin)
    const sellingPrice = totalCost * (1 + marginPercentage / 100)
    const profit = sellingPrice - totalCost

    return {
      ingredientsCost: totalIngredientsCost,
      laborCost,
      overheadCost,
      totalCost,
      sellingPrice,
      profit,
      profitMargin: marginPercentage,
    }
  }

  const costs = calculateCosts()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Calculateur de coûts
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Input section */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recipe">Recette</Label>
              <Select value={selectedRecipe} onValueChange={setSelectedRecipe}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une recette" />
                </SelectTrigger>
                <SelectContent>
                  {recipes?.map((recipe) => (
                    <SelectItem key={recipe.id} value={recipe.id.toString()}>
                      {recipe.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantité</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="margin">Marge (%)</Label>
                <Input id="margin" type="number" min="0" value={margin} onChange={(e) => setMargin(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Results section */}
          {costs && (
            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-4 border-b">
                  <h3 className="font-semibold text-lg">Résultats du calcul</h3>
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Coût des ingrédients</span>
                    <span className="font-medium">{costs.ingredientsCost.toFixed(2)}DT</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Coût de main d'œuvre</span>
                    <span className="font-medium">{costs.laborCost.toFixed(2)}DT</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Frais généraux</span>
                    <span className="font-medium">{costs.overheadCost.toFixed(2)}DT</span>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="font-semibold">Coût total</span>
                    <span className="font-bold text-lg">{costs.totalCost.toFixed(2)}DT</span>
                  </div>

                  <div className="flex justify-between items-center bg-white rounded-lg p-3">
                    <span className="font-semibold text-blue-600">Prix de vente suggéré</span>
                    <span className="font-bold text-xl text-blue-600">{costs.sellingPrice.toFixed(2)}DT</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-green-600 font-medium">Bénéfice net</span>
                    <span className="font-bold text-green-600">{costs.profit.toFixed(2)}DT</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Marge bénéficiaire</span>
                    <span className="font-medium">{costs.profitMargin}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {!costs && (
            <div className="text-center py-8 text-gray-500">
              <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Sélectionnez une recette pour calculer les coûts</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
