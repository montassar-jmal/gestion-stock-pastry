"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import {
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Edit,
  Trash2,
  Plus,
  Minus,
  BarChart3,
  Clock,
} from "lucide-react"
import { useIngredients, useData } from "@/contexts/data-context"
import { useToast } from "@/hooks/use-toast"
import EditIngredientModal from "./edit-ingredient-modal"
import DeleteConfirmationModal from "./delete-confirmation-modal"

interface IngredientDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  ingredientId: number | null
}

export default function IngredientDetailsModal({ isOpen, onClose, ingredientId }: IngredientDetailsModalProps) {
  const { ingredients = [], updateStock, deleteIngredient } = useIngredients()
  const { stockMovements = [] } = useData()
  const { toast } = useToast()
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const ingredient = ingredients.find((i) => i.id === ingredientId)

  // Get stock movements for this ingredient
  const ingredientMovements = (stockMovements || []).filter((m) => m.ingredientId === ingredientId)

  // Calculate statistics
  const totalIn = ingredientMovements.filter((m) => m.type === "in").reduce((sum, m) => sum + m.quantity, 0)

  const totalOut = ingredientMovements.filter((m) => m.type === "out").reduce((sum, m) => sum + m.quantity, 0)

  const averageUsage =
    ingredientMovements.length > 0
      ? totalOut / Math.max(1, ingredientMovements.filter((m) => m.type === "out").length)
      : 0

  if (!ingredient) {
    return null
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ok":
        return "bg-green-600 text-white border-2 border-green-700"
      case "low":
        return "bg-yellow-500 text-yellow-900 border-2 border-yellow-600"
      case "critical":
        return "bg-red-600 text-white border-2 border-red-700"
      case "out":
        return "bg-gray-600 text-white border-2 border-gray-700"
      default:
        return "bg-gray-600 text-white border-2 border-gray-700"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "ok":
        return "Stock OK"
      case "low":
        return "Stock Faible"
      case "critical":
        return "Stock Critique"
      case "out":
        return "Rupture"
      default:
        return "Inconnu"
    }
  }

  const handleQuickStock = async (amount: number) => {
    if (!updateStock) return

    try {
      // S'assurer que amount est bien un nombre
      const numAmount = Number(amount) || 0
      const quantity = Math.abs(numAmount)
      const type = numAmount > 0 ? "in" : "out"
      
      // Log pour débogage
      console.log("Quick stock (modal):", {
        ingredientId: ingredient.id,
        amount,
        numAmount,
        quantity,
        type
      })
      
      await updateStock(ingredient.id, quantity, type, "Ajustement rapide")
      toast({
        title: "Stock mis à jour",
        description: `${quantity} ${ingredient.unit} ${type === "in" ? "ajouté" : "retiré"}`,
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le stock",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (!deleteIngredient) return

    try {
      await deleteIngredient(ingredient.id)
      toast({
        title: "Ingrédient supprimé",
        description: `${ingredient.name} a été supprimé avec succès`,
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'ingrédient",
        variant: "destructive",
      })
    }
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const stockPercentage = ingredient.maxStock > 0 ? (ingredient.currentStock / ingredient.maxStock) * 100 : 0

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-2xl">{ingredient.name}</DialogTitle>
                <DialogDescription asChild>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <Badge className={getStatusColor(ingredient.status)}>{getStatusLabel(ingredient.status)}</Badge>
                    <span>Catégorie: {ingredient.categoryName}</span>
                  </div>
                </DialogDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowEditModal(true)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setShowDeleteModal(true)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
              </div>
            </div>
          </DialogHeader>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
              <TabsTrigger value="movements">Mouvements</TabsTrigger>
              <TabsTrigger value="analytics">Analyses</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Stock Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Stock Actuel</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {ingredient.currentStock} {ingredient.unit}
                    </div>
                    <Progress value={stockPercentage} className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">{stockPercentage.toFixed(1)}% du stock maximum</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Seuil Minimum</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {ingredient.minStock} {ingredient.unit}
                    </div>
                    <div className="flex items-center mt-2">
                      {ingredient.currentStock <= ingredient.minStock ? (
                        <AlertTriangle className="h-4 w-4 text-red-500 mr-1" />
                      ) : (
                        <Package className="h-4 w-4 text-green-500 mr-1" />
                      )}
                      <span className="text-xs">
                        {ingredient.currentStock <= ingredient.minStock ? "Seuil atteint" : "Stock suffisant"}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Prix Unitaire</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {(ingredient.unitPrice || ingredient.pricePerUnit || 0).toFixed(2)}DT
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Valeur stock: {((ingredient.currentStock || 0) * (ingredient.unitPrice || ingredient.pricePerUnit || 0)).toFixed(2)}DT
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Actions Rapides</CardTitle>
                  <CardDescription>Ajuster rapidement le stock</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickStock(1)}
                      className="text-green-600 border-green-200 hover:bg-green-50"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      +1
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickStock(10)}
                      className="text-green-600 border-green-200 hover:bg-green-50"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      +10
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickStock(-1)}
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      disabled={ingredient.currentStock < 1}
                    >
                      <Minus className="h-4 w-4 mr-1" />
                      -1
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickStock(-10)}
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      disabled={ingredient.currentStock < 10}
                    >
                      <Minus className="h-4 w-4 mr-1" />
                      -10
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Additional Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Informations Générales</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Créé le:</span>
                      <span className="text-sm">{formatDate(ingredient.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Modifié le:</span>
                      <span className="text-sm">{formatDate(ingredient.lastUpdated)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Stock max:</span>
                      <span className="text-sm">
                        {ingredient.maxStock} {ingredient.unit}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Statistiques</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total entrées:</span>
                      <span className="text-sm text-green-600">
                        +{totalIn} {ingredient.unit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total sorties:</span>
                      <span className="text-sm text-red-600">
                        -{totalOut} {ingredient.unit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Usage moyen:</span>
                      <span className="text-sm">
                        {(averageUsage || 0).toFixed(1)} {ingredient.unit}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="movements" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Historique des Mouvements</CardTitle>
                  <CardDescription>
                    {ingredientMovements.length} mouvement{ingredientMovements.length > 1 ? "s" : ""} enregistré
                    {ingredientMovements.length > 1 ? "s" : ""}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    {ingredientMovements.length > 0 ? (
                      <div className="space-y-3">
                        {ingredientMovements
                          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                          .map((movement) => (
                            <div key={movement.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div className="flex items-center space-x-3">
                                <div
                                  className={`p-2 rounded-full ${
                                    movement.type === "in" ? "bg-green-100" : "bg-red-100"
                                  }`}
                                >
                                  {movement.type === "in" ? (
                                    <TrendingUp className="h-4 w-4 text-green-600" />
                                  ) : (
                                    <TrendingDown className="h-4 w-4 text-red-600" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-medium">{movement.type === "in" ? "Entrée" : "Sortie"} de stock</p>
                                  <p className="text-sm text-muted-foreground">{movement.reason}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p
                                  className={`font-medium ${
                                    movement.type === "in" ? "text-green-600" : "text-red-600"
                                  }`}
                                >
                                  {movement.type === "in" ? "+" : "-"}
                                  {movement.quantity} {movement.unit}
                                </p>
                                <p className="text-xs text-muted-foreground">{formatDate(movement.timestamp)}</p>
                              </div>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-muted-foreground">Aucun mouvement enregistré</p>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5" />
                      <span>Tendances</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm">Utilisation ce mois</span>
                          <span className="text-sm font-medium">
                            {totalOut} {ingredient.unit}
                          </span>
                        </div>
                        <Progress value={Math.min((totalOut / ingredient.maxStock) * 100, 100)} />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm">Réapprovisionnement</span>
                          <span className="text-sm font-medium">
                            {totalIn} {ingredient.unit}
                          </span>
                        </div>
                        <Progress value={Math.min((totalIn / ingredient.maxStock) * 100, 100)} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <AlertTriangle className="h-5 w-5" />
                      <span>Alertes</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {ingredient.currentStock <= ingredient.minStock && (
                        <div className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-red-800">Stock en dessous du seuil minimum</span>
                        </div>
                      )}
                      {ingredient.currentStock === 0 && (
                        <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                          <Package className="h-4 w-4 text-gray-600" />
                          <span className="text-sm text-gray-800">Stock épuisé</span>
                        </div>
                      )}
                      {ingredient.currentStock > ingredient.minStock && ingredient.currentStock > 0 && (
                        <div className="flex items-center space-x-2 p-2 bg-green-50 rounded-lg">
                          <Package className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-800">Stock suffisant</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommandations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {ingredient.currentStock <= ingredient.minStock && (
                      <div className="flex items-start space-x-2 p-3 bg-yellow-50 rounded-lg">
                        <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-yellow-800">Réapprovisionnement recommandé</p>
                          <p className="text-xs text-yellow-700">
                            Commandez au moins {ingredient.maxStock - ingredient.currentStock} {ingredient.unit} pour
                            atteindre le stock maximum.
                          </p>
                        </div>
                      </div>
                    )}
                    {averageUsage > 0 && (
                      <div className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                        <BarChart3 className="h-4 w-4 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-800">Analyse d'usage</p>
                          <p className="text-xs text-blue-700">
                            Basé sur l'usage moyen de {(averageUsage || 0).toFixed(1)} {ingredient.unit}, le stock actuel
                            durera environ {averageUsage > 0 ? Math.floor((ingredient.currentStock || 0) / averageUsage) : 0} utilisations.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <EditIngredientModal isOpen={showEditModal} onClose={() => setShowEditModal(false)} ingredient={ingredient} />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Supprimer l'ingrédient"
        message={`Êtes-vous sûr de vouloir supprimer "${ingredient.name}" ? Cette action est irréversible.`}
      />
    </>
  )
}
