"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Package,
  User,
  Mail,
  Calendar,
  Clock,
  Euro,
  Edit,
  Trash2,
  Printer,
  CheckCircle,
  Truck,
  XCircle,
  Play,
} from "lucide-react"
import { useOrders } from "@/contexts/data-context"
import { toast } from "@/hooks/use-toast"

interface OrderDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  orderId: string | number | null
}

const statusConfig = {
  pending: { label: "En attente", color: "bg-yellow-500", progress: 10, icon: Clock },
  confirmed: { label: "Confirmée", color: "bg-blue-500", progress: 25, icon: CheckCircle },
  in_progress: { label: "En cours", color: "bg-orange-500", progress: 50, icon: Package },
  completed: { label: "Terminée", color: "bg-green-500", progress: 100, icon: CheckCircle },
  cancelled: { label: "Annulée", color: "bg-red-500", progress: 0, icon: XCircle },
}

export default function OrderDetailsModal({ isOpen, onClose, orderId }: OrderDetailsModalProps) {
  const { orders, updateOrder } = useOrders()
  const [loading, setLoading] = useState(false)
  const [updating, setUpdating] = useState(false)

  const order = orders.find((o) => o.id.toString() === orderId?.toString())

  const handleStatusUpdate = async (newStatus: string) => {
    if (!order) return

    setUpdating(true)
    try {
      const updatedOrder = { ...order, status: newStatus as any }
      await updateOrder(updatedOrder)

      toast({
        title: "Statut mis à jour",
        description: `La commande est maintenant "${statusConfig[newStatus as keyof typeof statusConfig].label}"`,
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive",
      })
    } finally {
      setUpdating(false)
    }
  }

  const handleConfirmOrder = async () => {
    if (!order) return
    await handleStatusUpdate("confirmed")
  }

  const handleStartOrder = async () => {
    if (!order) return
    await handleStatusUpdate("in_progress")
  }

  const handleCancelOrder = async () => {
    if (!order) return
    await handleStatusUpdate("cancelled")
  }

  const handleMarkCompleted = async () => {
    if (!order) return
    await handleStatusUpdate("completed")
  }

  const handleGenerateInvoice = async () => {
    if (!order) return

    try {
      toast({
        title: "Facture générée",
        description: "La facture a été générée avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de générer la facture",
        variant: "destructive",
      })
    }
  }

  const handleDeleteOrder = async () => {
    if (!order) return

    try {
      // Implement delete logic here
      toast({
        title: "Commande supprimée",
        description: "La commande a été supprimée avec succès",
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la commande",
        variant: "destructive",
      })
    }
  }

  if (!order) return null

  const config = statusConfig[order.status as keyof typeof statusConfig]
  const StatusIcon = config.icon

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Package className="h-5 w-5" />
            <span>Commande {order.orderNumber}</span>
          </DialogTitle>
          <DialogDescription>Détails complets de la commande et gestion du statut</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="items">Articles</TabsTrigger>
            <TabsTrigger value="client">Client</TabsTrigger>
            <TabsTrigger value="tracking">Suivi</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Status and Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Statut de la commande</span>
                  <Badge variant="secondary" className="flex items-center space-x-1">
                    <StatusIcon className="h-4 w-4" />
                    <span>{config.label}</span>
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progression</span>
                    <span>{config.progress}%</span>
                  </div>
                  <Progress value={config.progress} className="h-3" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {/* Status Change Actions */}
                  {order.status === "pending" && (
                    <Button
                      size="sm"
                      onClick={handleConfirmOrder}
                      disabled={updating}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirmer
                    </Button>
                  )}

                  {order.status === "confirmed" && (
                    <Button
                      size="sm"
                      onClick={handleStartOrder}
                      disabled={updating}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Démarrer
                    </Button>
                  )}

                  {order.status === "in_progress" && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate("completed")}
                      disabled={updating}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Marquer prêt
                    </Button>
                  )}

                  {order.status === "in_progress" && (
                    <Button
                      size="sm"
                      onClick={handleMarkCompleted}
                      disabled={updating}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Terminer
                    </Button>
                  )}

                  {order.status !== "cancelled" && order.status !== "completed" && (
                    <Button size="sm" variant="destructive" onClick={handleCancelOrder} disabled={updating}>
                      <XCircle className="h-4 w-4 mr-2" />
                      Annuler
                    </Button>
                  )}

                  <Button variant="outline" onClick={handleGenerateInvoice}>
                    <Printer className="h-4 w-4 mr-2" />
                    Facture
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Informations générales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Numéro:</span>
                    <span className="font-medium">{order.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date de commande:</span>
                    <span className="font-medium">{new Date(order.orderDate).toLocaleDateString("fr-FR")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date de livraison:</span>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString("fr-FR") : "Non définie"}</span>
                    </div>
                  </div>
                  {order.deliveryDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Heure de livraison:</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>
                          {new Date(order.deliveryDate).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Client</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="font-medium">{order.clientName}</span>
                  </div>
                  {order.clientName && (
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span>{order.clientName}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Montants</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sous-total:</span>
                    <span className="font-medium">{((Number(order.totalAmount) || 0) * 0.8).toFixed(2)}DT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">TVA (20%):</span>
                    <span className="font-medium">{((Number(order.totalAmount) || 0) * 0.2).toFixed(2)}DT</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">Total:</span>
                    <div className="flex items-center space-x-1">
                      <Euro className="h-4 w-4" />
                      <span className="font-bold text-lg">{(Number(order.totalAmount) || 0).toFixed(2)}DT</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Notes */}
            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700">{order.notes}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="items" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Articles commandés</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead>Quantité</TableHead>
                      <TableHead>Prix unitaire</TableHead>
                      <TableHead>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.items.map((item: any, index: number) => {
                      const unitPrice = Number(item.unitPrice ?? item.price ?? 0) || 0
                      const totalPrice = Number(item.totalPrice ?? (unitPrice * (Number(item.quantity) || 0))) || 0
                      return (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.recipeName}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>{unitPrice.toFixed(2)}DT</TableCell>
                          <TableCell className="font-semibold">{totalPrice.toFixed(2)}DT</TableCell>
                        </TableRow>
                      )
                    })}
                    <TableRow className="border-t-2">
                      <TableCell colSpan={3} className="font-bold">
                        Total
                      </TableCell>
                      <TableCell className="font-bold text-lg">{(Number(order.totalAmount) || 0).toFixed(2)}DT</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="client" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Informations client</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-semibold">Contact</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>{order.clientName}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span>{order.clientName}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-semibold">Livraison</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>{order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString("fr-FR") : "Non définie"}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>
                          {order.deliveryDate ? new Date(order.deliveryDate).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }) : "Non définie"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tracking" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Historique de la commande</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(statusConfig).map(([status, config]) => {
                    const isCompleted =
                      Object.keys(statusConfig).indexOf(order.status) >= Object.keys(statusConfig).indexOf(status)
                    const isCurrent = order.status === status
                    const StatusIcon = config.icon

                    return (
                      <div
                        key={status}
                        className={`flex items-center space-x-4 p-3 rounded-lg ${
                          isCurrent ? "bg-blue-50 border border-blue-200" : isCompleted ? "bg-green-50" : "bg-gray-50"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-full ${
                            isCurrent
                              ? "bg-blue-500 text-white"
                              : isCompleted
                                ? "bg-green-500 text-white"
                                : "bg-gray-300 text-gray-600"
                          }`}
                        >
                          <StatusIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{config.label}</div>
                          <div className="text-sm text-gray-600">
                            {isCurrent && "Statut actuel"}
                            {isCompleted && !isCurrent && "Terminé"}
                            {!isCompleted && !isCurrent && "En attente"}
                          </div>
                        </div>
                        {isCurrent && (
                          <Badge variant="default" className="bg-blue-100 text-blue-800">
                            Actuel
                          </Badge>
                        )}
                        {isCompleted && !isCurrent && (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            ✓
                          </Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex space-x-2">
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
            <Button variant="outline" onClick={handleGenerateInvoice}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimer
            </Button>
            <Button variant="destructive" onClick={handleDeleteOrder}>
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          </div>
          <Button onClick={onClose}>Fermer</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
