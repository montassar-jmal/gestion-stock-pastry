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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ok":
        return <CheckCircle className="h-4 w-4" />
      case "low":
      case "critical":
        return <AlertTriangle className="h-4 w-4" />
      case "out":
        return <Package className="h-4 w-4" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  const handleQuickStockUpdate = async (ingredientId: number, amount: number) => {
    try {
      await updateStock(
        ingredientId,
        Math.abs(amount),
        amount > 0 ? "in" : "out",
        amount > 0 ? "Ajout rapide" : "Retrait rapide",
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
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{stockStats.total}</div>
            <p className="text-sm text-gray-600">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{stockStats.ok}</div>
            <p className="text-sm text-gray-600">OK</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-600">{stockStats.low}</div>
            <p className="text-sm text-gray-600">Faible</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{stockStats.critical}</div>
            <p className="text-sm text-gray-600">Critique</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-600">{stockStats.out}</div>
            <p className="text-sm text-gray-600">Épuisé</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>Gestion du Stock</span>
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
            {filteredIngredients.map((ingredient) => {
              const stockPercentage = Math.min((ingredient.currentStock / ingredient.maxStock) * 100, 100)

              return (
                <Card
                  key={ingredient.id}
                  className="border-l-4"
                  style={{ borderLeftColor: getStatusColor(ingredient.status).replace("bg-", "#") }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{ingredient.name}</h3>
                        <p className="text-sm text-gray-600">{ingredient.category}</p>
                      </div>
                      <Badge variant="secondary" className={`${getStatusColor(ingredient.status)} text-white`}>
                        {getStatusIcon(ingredient.status)}
                        <span className="ml-1 capitalize">{ingredient.status}</span>
                      </Badge>
                    </div>

                    {/* Stock Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Stock</span>
                        <span className="font-medium">
                          {ingredient.currentStock} / {ingredient.maxStock} {ingredient.unit}
                        </span>
                      </div>
                      <Progress value={stockPercentage} className="h-2" />
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuickStockUpdate(ingredient.id, -1)}
                          disabled={ingredient.currentStock < 1}
                          className="h-8 w-8 p-0"
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuickStockUpdate(ingredient.id, 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="text-sm text-gray-600">
                        {ingredient.pricePerUnit.toFixed(2)}€/{ingredient.unit}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end">
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedIngredient(ingredient.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingIngredient(ingredient)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeletingIngredient(ingredient)}
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            {filteredIngredients.length === 0 && (
              <div className="col-span-full text-center py-8">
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
