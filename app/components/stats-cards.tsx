"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package, AlertTriangle, ChefHat, ShoppingCart, TrendingUp, TrendingDown } from "lucide-react"
import { useStats } from "@/contexts/data-context"

export default function StatsCards() {
  const { stats, loading } = useStats()

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
              </CardTitle>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const cards = [
    {
      title: "Stock Total",
      value: stats.totalIngredients,
      description: `${stats.lowStockCount} en stock faible`,
      icon: Package,
      trend: stats.lowStockCount === 0 ? "up" : "down",
      color: stats.lowStockCount === 0 ? "text-green-600" : "text-red-600",
      bgColor: stats.lowStockCount === 0 ? "bg-green-50" : "bg-red-50",
    },
    {
      title: "Alertes",
      value: stats.totalAlerts,
      description: `${stats.criticalAlerts} critiques`,
      icon: AlertTriangle,
      trend: stats.criticalAlerts === 0 ? "up" : "down",
      color: stats.criticalAlerts === 0 ? "text-green-600" : "text-red-600",
      bgColor: stats.criticalAlerts === 0 ? "bg-green-50" : "bg-red-50",
    },
    {
      title: "Recettes",
      value: stats.totalRecipes,
      description: `${stats.activeRecipes} actives`,
      icon: ChefHat,
      trend: "up",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Commandes",
      value: stats.totalOrders,
      description: `${stats.pendingOrders} en attente`,
      icon: ShoppingCart,
      trend: stats.pendingOrders > 0 ? "up" : "neutral",
      color: stats.pendingOrders > 0 ? "text-amber-600" : "text-green-600",
      bgColor: stats.pendingOrders > 0 ? "bg-amber-50" : "bg-green-50",
    },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
        <Card 
          key={index} 
          className="transition-all duration-300 border-gray-200/50 bg-white/80 backdrop-blur-sm hover:scale-105 hover:-translate-y-1 group overflow-hidden relative"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-amber-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-gray-700">{card.title}</CardTitle>
            <div className={`p-2.5 rounded-xl ${card.bgColor} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="flex items-baseline space-x-2 mb-2">
              <div className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {card.value}
              </div>
              {card.trend === "up" && (
                <div className="flex items-center text-green-600">
                  <TrendingUp className="h-5 w-5" />
                </div>
              )}
              {card.trend === "down" && (
                <div className="flex items-center text-red-600">
                  <TrendingDown className="h-5 w-5" />
                </div>
              )}
            </div>
            <p className="text-xs text-gray-600 font-medium mb-3">{card.description}</p>

            {/* Status badges */}
            {card.title === "Stock Total" && stats.lowStockCount > 0 && (
              <Badge className="mt-2 text-xs font-semibold bg-red-600 text-white border-2 border-red-700 px-2 py-1">
                Action requise
              </Badge>
            )}
            {card.title === "Alertes" && stats.criticalAlerts > 0 && (
              <Badge className="mt-2 text-xs font-semibold bg-red-600 text-white border-2 border-red-700 px-2 py-1">
                Urgent
              </Badge>
            )}
            {card.title === "Commandes" && stats.pendingOrders > 0 && (
              <Badge variant="secondary" className="mt-2 text-xs bg-amber-100 text-amber-800 font-semibold shadow-sm">
                À traiter
              </Badge>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
