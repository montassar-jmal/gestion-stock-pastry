"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import {
  Search,
  Filter,
  Eye,
  Clock,
  CheckCircle,
  Package,
  Truck,
  AlertCircle,
  Calendar,
  User,
  Euro,
} from "lucide-react"
import { useOrders } from "@/contexts/data-context"
import OrderDetailsModal from "./modals/order-details-modal"
import NewOrderModal from "./modals/new-order-modal"
import { Plus } from "lucide-react"

const statusConfig = {
  pending: { label: "En attente", color: "bg-yellow-500", progress: 10 },
  confirmed: { label: "Confirmée", color: "bg-blue-500", progress: 25 },
  in_progress: { label: "En cours", color: "bg-orange-500", progress: 50 },
  ready: { label: "Prête", color: "bg-green-500", progress: 85 },
  delivered: { label: "Livrée", color: "bg-gray-500", progress: 100 },
  cancelled: { label: "Annulée", color: "bg-red-500", progress: 0 },
}

export default function OrderTracking() {
  const { orders, updateOrder } = useOrders()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedOrder, setSelectedOrder] = useState<number | null>(null)
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false)

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.clientName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleStatusChange = (orderId: number, newStatus: string) => {
    const order = orders.find((o) => o.id === orderId)
    if (order) {
      updateOrder({
        ...order,
        status: newStatus as any,
      })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />
      case "confirmed":
        return <CheckCircle className="h-4 w-4" />
      case "in_progress":
        return <Package className="h-4 w-4" />
      case "ready":
        return <CheckCircle className="h-4 w-4" />
      case "delivered":
        return <Truck className="h-4 w-4" />
      case "cancelled":
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const orderStats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    inProgress: orders.filter((o) => o.status === "in_progress").length,
    completed: orders.filter((o) => o.status === "completed").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{orderStats.total}</div>
            <p className="text-sm text-gray-600">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-600">{orderStats.pending}</div>
            <p className="text-sm text-gray-600">En attente</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{orderStats.inProgress}</div>
            <p className="text-sm text-gray-600">En cours</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{orderStats.completed}</div>
            <p className="text-sm text-gray-600">Terminées</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{orderStats.cancelled}</div>
            <p className="text-sm text-gray-600">Annulées</p>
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
            <span>Suivi des Commandes</span>
          </CardTitle>
          <CardDescription>Gérez et suivez toutes vos commandes en temps réel</CardDescription>
            </div>
            <Button onClick={() => setIsNewOrderModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter une commande
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher par numéro ou client..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="confirmed">Confirmées</SelectItem>
                <SelectItem value="in_progress">En cours</SelectItem>
                <SelectItem value="completed">Terminées</SelectItem>
                <SelectItem value="cancelled">Annulées</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const config = statusConfig[order.status as keyof typeof statusConfig]
              return (
                <Card
                  key={order.id}
                  className="border-l-4"
                  style={{ borderLeftColor: config.color.replace("bg-", "#") }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="font-semibold text-lg">{order.orderNumber}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{order.clientName}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{order.deliveryDate ? order.deliveryDate.toLocaleDateString("fr-FR") : "Non définie"}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Euro className="h-4 w-4" />
                              <span>{order.totalAmount.toFixed(2)}DT</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="flex items-center space-x-1">
                          {getStatusIcon(order.status)}
                          <span>{config.label}</span>
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order.id)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progression</span>
                        <span>{config.progress}%</span>
                      </div>
                      <Progress value={config.progress} className="h-2" />
                    </div>

                    {/* Items Summary */}
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Articles commandés:</p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item, index) => (
                          <Badge key={index} variant="outline">
                            {item.quantity}x {item.recipeName}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Status Actions */}
                    <div className="flex flex-wrap gap-2">
                      {order.status === "pending" && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(order.id, "confirmed")}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Confirmer
                        </Button>
                      )}
                      {order.status === "confirmed" && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(order.id, "in_progress")}
                          className="bg-orange-600 hover:bg-orange-700"
                        >
                          Démarrer
                        </Button>
                      )}
                      {order.status === "in_progress" && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(order.id, "ready")}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          Marquer prêt
                        </Button>
                      )}
                      {order.status === "in_progress" && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(order.id, "completed")}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          Terminer
                        </Button>
                      )}
                      {order.status !== "cancelled" && order.status !== "completed" && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleStatusChange(order.id, "cancelled")}
                        >
                          Annuler
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            {filteredOrders.length === 0 && (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Aucune commande trouvée</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Order Details Modal */}
      <OrderDetailsModal
        isOpen={selectedOrder !== null}
        onClose={() => setSelectedOrder(null)}
        orderId={selectedOrder}
      />

      {/* New Order Modal */}
      <NewOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
      />
    </div>
  )
}
