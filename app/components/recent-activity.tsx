"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ShoppingCart, ChefHat, Plus, Minus, AlertTriangle, Clock } from "lucide-react"
import { useData } from "@/contexts/data-context"

export default function RecentActivity() {
  const data = useData()

  // Check if data is available
  if (!data || data.isLoading) {
    return (
      <Card className="h-full border-gray-200/50 bg-white/80 backdrop-blur-sm">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-200/50">
          <CardTitle className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-blue-100">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <span className="text-xl font-bold text-gray-900">Activité Récente</span>
          </CardTitle>
          <CardDescription className="text-gray-600 font-medium">Dernières actions et événements du système</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Chargement des activités...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const { stockMovements, orders, recipes, ingredients } = data

  // Generate recent activities from all data sources
  const generateActivities = (): Array<{
    id: string
    type: string
    title: string
    description: string
    timestamp: Date
    icon: any
    color: string
    bgColor: string
  }> => {
    const activities: Array<{
      id: string
      type: string
      title: string
      description: string
      timestamp: Date
      icon: any
      color: string
      bgColor: string
    }> = []

    // Stock movements
    if (stockMovements && stockMovements.length > 0) {
      stockMovements.slice(0, 5).forEach((movement) => {
        activities.push({
          id: `stock-${movement.id}`,
          type: "stock",
          title: `Stock ${movement.type === "in" ? "ajouté" : movement.type === "out" ? "retiré" : "ajusté"}`,
          description: `${movement.quantity} ${movement.unit} de ${movement.ingredientName}`,
          timestamp: movement.timestamp,
          icon: movement.type === "in" ? Plus : Minus,
          color: movement.type === "in" ? "text-green-600" : "text-red-600",
          bgColor: movement.type === "in" ? "bg-green-50" : "bg-red-50",
        })
      })
    }

    // Recent orders
    if (orders && orders.length > 0) {
      orders
        .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
        .slice(0, 3)
        .forEach((order) => {
          activities.push({
            id: `order-${order.id}`,
            type: "order",
            title: `Commande ${order.orderNumber}`,
            description: `${order.clientName} - ${order.totalAmount.toFixed(2)}DT`,
            timestamp: order.orderDate,
            icon: ShoppingCart,
            color: "text-blue-600",
            bgColor: "bg-blue-50",
          })
        })
    }

    // Recent recipes
    if (recipes && recipes.length > 0) {
      recipes
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 2)
        .forEach((recipe) => {
          activities.push({
            id: `recipe-${recipe.id}`,
            type: "recipe",
            title: `Recette créée`,
            description: `${recipe.name} - ${recipe.categoryName}`,
            timestamp: recipe.createdAt,
            icon: ChefHat,
            color: "text-purple-600",
            bgColor: "bg-purple-50",
          })
        })
    }

    // Recent alerts from low stock ingredients
    if (ingredients && ingredients.length > 0) {
      ingredients
        .filter((ingredient) => ingredient.status !== "ok")
        .slice(0, 3)
        .forEach((ingredient) => {
          activities.push({
            id: `alert-${ingredient.id}`,
            type: "alert",
            title: ingredient.status === "out" ? "Stock épuisé" : "Stock faible",
            description: `${ingredient.name}: ${ingredient.currentStock} ${ingredient.unit}`,
            timestamp: ingredient.lastUpdated,
            icon: AlertTriangle,
            color: ingredient.status === "out" || ingredient.status === "critical" ? "text-red-600" : "text-orange-600",
            bgColor: ingredient.status === "out" || ingredient.status === "critical" ? "bg-red-50" : "bg-orange-50",
          })
        })
    }

    // Sort by timestamp and return latest 10
    return activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10)
  }

  const activities = generateActivities()

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date()
    const diff = now.getTime() - new Date(timestamp).getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "À l'instant"
    if (minutes < 60) return `Il y a ${minutes}min`
    if (hours < 24) return `Il y a ${hours}h`
    if (days < 7) return `Il y a ${days}j`
    return new Date(timestamp).toLocaleDateString("fr-FR")
  }

  const getStatusBadge = (type: string) => {
    switch (type) {
      case "stock":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            Stock
          </Badge>
        )
      case "order":
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            Commande
          </Badge>
        )
      case "recipe":
        return (
          <Badge variant="secondary" className="bg-purple-100 text-purple-800">
            Recette
          </Badge>
        )
      case "alert":
        return <Badge className="bg-red-600 text-white font-semibold px-2 py-1 border-2 border-red-700">Alerte</Badge>
      default:
        return <Badge variant="outline">Activité</Badge>
    }
  }

  return (
    <Card className="h-full border-gray-200/50 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-200/50">
        <CardTitle className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-blue-100">
            <Clock className="h-5 w-5 text-blue-600" />
          </div>
          <span className="text-xl font-bold text-gray-900">Activité Récente</span>
        </CardTitle>
        <CardDescription className="text-gray-600 font-medium">Dernières actions et événements du système</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-4">
            {activities.length > 0 ? (
              activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start space-x-3 p-4 rounded-xl hover:bg-gray-50/80 transition-all duration-200 border border-transparent hover:border-gray-200/50"
                >
                  <div className={`p-2.5 rounded-xl ${activity.bgColor} flex-shrink-0 shadow-sm`}>
                    <activity.icon className={`h-5 w-5 ${activity.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{activity.title}</p>
                      {getStatusBadge(activity.type)}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{activity.description}</p>
                    <p className="text-xs text-gray-400">{formatTimestamp(activity.timestamp)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Aucune activité récente</p>
                <p className="text-sm text-gray-400">Les actions apparaîtront ici en temps réel</p>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Quick Stats */}
        <div className="mt-6 pt-6 border-t border-gray-200/50">
          <div className="grid grid-cols-2 gap-6 text-center">
            <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200/50">
              <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-1">
                {orders?.length || 0}
              </p>
              <p className="text-xs font-semibold text-gray-700">Commandes totales</p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200/50">
              <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent mb-1">
                {ingredients?.length || 0}
              </p>
              <p className="text-xs font-semibold text-gray-700">Ingrédients gérés</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
