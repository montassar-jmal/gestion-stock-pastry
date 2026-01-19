"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Package, ShoppingCart, ChefHat, Calculator, Users, FolderOpen, UserPlus } from "lucide-react"

interface QuickActionsProps {
  onNewOrder: () => void
  onAddStock: () => void
  onAddIngredient: () => void
  onAddRecipe: () => void
  onManageCategories: () => void
  onCostCalculator: () => void
  onAddClient: () => void
  onManageClients: () => void
}

export default function QuickActions({
  onNewOrder,
  onAddStock,
  onAddIngredient,
  onAddRecipe,
  onManageCategories,
  onCostCalculator,
  onAddClient,
  onManageClients,
}: QuickActionsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-blue-50 hover:border-blue-300 bg-white/50 backdrop-blur-sm border-gray-200/50 transition-all duration-200 hover:scale-105 group"
        onClick={onNewOrder}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
          <ShoppingCart className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Nouvelle commande</span>
      </Button>

      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-green-50 hover:border-green-300 bg-white/50 backdrop-blur-sm border-gray-200/50 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
        onClick={onAddStock}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <Plus className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Ajouter stock</span>
      </Button>

      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-purple-50 hover:border-purple-300 bg-white/50 backdrop-blur-sm border-gray-200/50 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
        onClick={onAddIngredient}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <Package className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Nouvel ingrédient</span>
      </Button>

      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-amber-50 hover:border-amber-300 bg-white/50 backdrop-blur-sm border-stone-200/50 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
        onClick={onAddRecipe}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <ChefHat className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Nouvelle recette</span>
      </Button>

      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-amber-50 hover:border-amber-300 bg-white/50 backdrop-blur-sm border-gray-200/50 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
        onClick={onManageCategories}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <FolderOpen className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Gérer catégories</span>
      </Button>

      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-yellow-50 hover:border-yellow-300 bg-white/50 backdrop-blur-sm border-gray-200/50 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
        onClick={onCostCalculator}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <Calculator className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Calculer coûts</span>
      </Button>

      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-teal-50 hover:border-teal-300 bg-white/50 backdrop-blur-sm border-gray-200/50 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
        onClick={onAddClient}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <UserPlus className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Ajouter client</span>
      </Button>

      <Button
        variant="outline"
        className="h-28 flex flex-col items-center justify-center gap-3 hover:bg-indigo-50 hover:border-indigo-300 bg-white/50 backdrop-blur-sm border-gray-200/50 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
        onClick={onManageClients}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <Users className="h-6 w-6 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-700">Gérer les clients</span>
      </Button>
    </div>
  )
}
