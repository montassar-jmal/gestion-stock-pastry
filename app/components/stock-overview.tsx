"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Search, Filter, Eye, Edit, Trash2, Plus, Minus, Package, AlertTriangle, CheckCircle } from "lucide-react"
import { useIngredients } from "@/contexts/data-context"
import IngredientDetailsModal from "./modals/ingredient-details-modal"
import EditIngredientModal from "./modals/edit-ingredient-modal"
import DeleteConfirmationModal from "./modals/delete-confirmation-modal"
import AddIngredientModal from "./modals/add-ingredient-modal"

export default function StockOverview() {
  const { ingredients, updateStock, deleteIngredient } = useIngredients()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedIngredient, setSelectedIngredient] = useState<number | null>(null)
  const [editingIngredient, setEditingIngredient] = useState<any>(null)
  const [deletingIngredient, setDeletingIngredient] = useState<any>(null)
  const [isAddIngredientOpen, setIsAddIngredientOpen] = useState(false)

  const filteredIngredients = ingredients.filter((ingredient) => {
    const matchesSearch = ingredient.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || ingredient.category === categoryFilter
    const matchesStatus = statusFilter === "all" || ingredient.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  const categories = [...new Set(ingredients.map((i) => i.category))]

  const getStatusInfo = (ingredient: any) => {
    const { currentStock, minStock, maxStock, status } = ingredient
    
    // Vérifier si le stock dépasse le maximum (overstock)
    if (currentStock > maxStock) {
      return {
        label: "Overstock",
        color: "bg-gray-600 text-white",
        IconComponent: Package,
      }
    }
    
    switch (status) {
      case "ok":
        return {
          label: "Ok",
          color: "bg-green-600 text-white",
          IconComponent: CheckCircle,
        }
      case "low":
        return {
          label: "Faible",
          color: "bg-yellow-500 text-white",
          IconComponent: AlertTriangle,
        }
      case "critical":
        return {
          label: "Alert",
          color: "bg-red-600 text-white",
          IconComponent: AlertTriangle,
        }
      case "out":
        return {
          label: "Épuisé",
          color: "bg-gray-500 text-white",
          IconComponent: Package,
        }
      default:
        return {
          label: status || "Ok",
          color: "bg-gray-500 text-white",
          IconComponent: Package,
        }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ok":
        return "bg-green-500"
      case "low":
        return "bg-yellow-500"
      case "critical":
        return "bg-red-500"
      case "out":
        return "bg-gray-500"
      default:
        return "bg-gray-500"
    }
  }

  const getUnitPrice = (ingredient: any) => {
    const value =
      ingredient?.pricePerUnit ?? ingredient?.unitPrice ?? ingredient?.unitCost ?? 0
    return Number.isFinite(value) ? Number(value) : 0
  }

  const handleQuickStockUpdate = async (ingredientId: number, amount: number) => {
    try {
      // S'assurer que amount est bien un nombre
      const numAmount = Number(amount) || 0
      const quantity = Math.abs(numAmount)
      const type = numAmount > 0 ? "in" : "out"
      
      // Log pour débogage
      console.log("Quick stock update:", {
        ingredientId,
        amount,
        numAmount,
        quantity,
        type
      })
      
      await updateStock(
        ingredientId,
        quantity,
        type,
        type === "in" ? "Ajout rapide" : "Retrait rapide",
      )
    } catch (error) {
      console.error("Failed to update stock:", error)
    }
  }

  const handleDelete = async (ingredient: any) => {
    try {
      await deleteIngredient(ingredient.id)
      setDeletingIngredient(null)
    } catch (error) {
      console.error("Failed to delete ingredient:", error)
    }
  }

  const stockStats = {
    total: ingredients.length,
    ok: ingredients.filter((i) => i.status === "ok").length,
    low: ingredients.filter((i) => i.status === "low").length,
    critical: ingredients.filter((i) => i.status === "critical").length,
    out: ingredients.filter((i) => i.status === "out").length,
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { key: "stat-total", value: stockStats.total, label: "Total", color: "text-blue-600" },
          { key: "stat-ok", value: stockStats.ok, label: "OK", color: "text-green-600" },
          { key: "stat-low", value: stockStats.low, label: "Faible", color: "text-yellow-600" },
          { key: "stat-critical", value: stockStats.critical, label: "Critique", color: "text-red-600" },
          { key: "stat-out", value: stockStats.out, label: "Épuisé", color: "text-gray-600" },
        ].map((stat) => (
          <Card key={stat.key}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>Stock Ingrédients</span>
              </CardTitle>
              <CardDescription>Gérez vos ingrédients et suivez les niveaux de stock</CardDescription>
            </div>
            <Button onClick={() => setIsAddIngredientOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Nouvel ingrédient
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher un ingrédient..."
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
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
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
                <SelectItem value="ok">OK</SelectItem>
                <SelectItem value="low">Faible</SelectItem>
                <SelectItem value="critical">Critique</SelectItem>
                <SelectItem value="out">Épuisé</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Ingredients Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIngredients.map((ingredient, index) => {
              const statusInfo = getStatusInfo(ingredient)
              const Icon = statusInfo.IconComponent

              return (
                <Card
                  key={ingredient.id || `ingredient-${index}`}
                  className="border border-stone-200 hover:shadow-lg transition-shadow"
                >
                  <CardContent className="p-4">
                    {/* Header with name and status badge */}
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-lg text-stone-900">{ingredient.name}</h3>
                      <Badge className={`${statusInfo.color} font-semibold px-2 py-1 flex items-center gap-1`}>
                        <Icon className="h-4 w-4" />
                        <span>{statusInfo.label}</span>
                      </Badge>
                    </div>

                    {/* Stock label and quantity */}
                    <div className="mb-3">
                      <p className="text-sm text-stone-600 mb-1">Stock</p>
                      <p className="text-base font-medium text-stone-800">
                        {Number(ingredient.currentStock ?? ingredient.quantity ?? 0).toFixed(0)} / {Number(ingredient.maxStock ?? 100).toFixed(0)} {ingredient.unit}
                      </p>
                    </div>

                    {/* Quantity controls and price */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuickStockUpdate(ingredient.id, -1)}
                          disabled={ingredient.currentStock < 1}
                          className="h-8 w-8 p-0 border-stone-300 hover:bg-stone-50"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuickStockUpdate(ingredient.id, 1)}
                          className="h-8 w-8 p-0 border-stone-300 hover:bg-stone-50"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="text-sm font-medium text-stone-700">
                        {getUnitPrice(ingredient).toFixed(2)}DT/{ingredient.unit}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-1 pt-2 border-t border-stone-100">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedIngredient(ingredient.id)}
                        className="h-8 w-8 p-0 hover:bg-stone-100"
                      >
                        <Eye className="h-4 w-4 text-stone-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingIngredient(ingredient)}
                        className="h-8 w-8 p-0 hover:bg-stone-100"
                      >
                        <Edit className="h-4 w-4 text-stone-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeletingIngredient(ingredient)}
                        className="h-8 w-8 p-0 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            {filteredIngredients.length === 0 && (
              <div key="no-ingredients" className="col-span-full text-center py-8">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Aucun ingrédient trouvé</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <IngredientDetailsModal
        isOpen={selectedIngredient !== null}
        onClose={() => setSelectedIngredient(null)}
        ingredientId={selectedIngredient}
      />

      <EditIngredientModal
        isOpen={editingIngredient !== null}
        onClose={() => setEditingIngredient(null)}
        ingredient={editingIngredient}
      />

      <DeleteConfirmationModal
        isOpen={deletingIngredient !== null}
        onClose={() => setDeletingIngredient(null)}
        onConfirm={() => handleDelete(deletingIngredient)}
        title="Supprimer l'ingrédient"
        message={`Êtes-vous sûr de vouloir supprimer "${deletingIngredient?.name}" ? Cette action est irréversible.`}
      />

      <AddIngredientModal
        isOpen={isAddIngredientOpen}
        onClose={() => setIsAddIngredientOpen(false)}
      />
    </div>
  )
}
