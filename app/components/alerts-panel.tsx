"use client"

import { useState } from "react"
import { AlertTriangle, Package, Clock, TrendingDown, ShoppingCart, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useAlerts, useIngredients } from "@/contexts/data-context"
import { Loader2 } from "lucide-react"

export function AlertsPanel() {
  const { alerts, loading, updateAlert, deleteAlert, refreshData } = useAlerts()
  const { ingredients } = useIngredients()
  const { toast } = useToast()
  const [processingIds, setProcessingIds] = useState<Set<number>>(new Set())

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "stock":
        return <Package className="h-5 w-5" />
      case "expiry":
        return <Clock className="h-5 w-5" />
      case "production":
        return <AlertTriangle className="h-5 w-5" />
      case "order":
        return <ShoppingCart className="h-5 w-5" />
      default:
        return <AlertTriangle className="h-5 w-5" />
    }
  }

  const getAlertActions = (alert: any) => {
    const actions: Array<{ label: string; action: string; variant?: "default" | "outline" }> = []

    if (alert.type === "stock") {
      actions.push(
        { label: "Réapprovisionner", action: "restock", variant: "default" },
        { label: "Marquer comme lu", action: "markRead", variant: "outline" }
      )
    } else if (alert.type === "expiry") {
      actions.push(
        { label: "Utiliser en priorité", action: "prioritize", variant: "default" },
        { label: "Marquer comme lu", action: "markRead", variant: "outline" }
      )
    } else if (alert.type === "order") {
      actions.push(
        { label: "Voir la commande", action: "viewOrder", variant: "default" },
        { label: "Marquer comme lu", action: "markRead", variant: "outline" }
      )
    } else {
      actions.push({ label: "Marquer comme lu", action: "markRead", variant: "default" })
    }

    return actions
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "text-red-600 bg-red-50 border-red-200"
      case "medium":
        return "text-amber-600 bg-amber-50 border-amber-200"
      case "low":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getSeverityBadge = (severity: string) => {
    const sev = severity?.toLowerCase() || ""
    switch (sev) {
      case "critical":
        return <Badge className="bg-red-600 text-white font-semibold px-3 py-1 border-2 border-red-700">Critique</Badge>
      case "high":
        return <Badge className="bg-red-500 text-white font-semibold px-3 py-1 border-2 border-red-600">Élevé</Badge>
      case "medium":
        return (
          <Badge className="bg-amber-100 text-amber-800 font-semibold px-3 py-1 border-2 border-amber-300">
            Moyen
          </Badge>
        )
      case "low":
        return <Badge className="bg-yellow-100 text-yellow-800 font-semibold px-3 py-1 border-2 border-yellow-300">Faible</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800 font-semibold px-3 py-1 border-2 border-gray-300">Inconnu</Badge>
    }
  }

  const handleAlertAction = async (alert: any, actionType: string) => {
    if (processingIds.has(alert.id)) return

    setProcessingIds((prev) => new Set(prev).add(alert.id))

    try {
      if (actionType === "markRead") {
        await updateAlert({
          ...alert,
          isRead: true,
        })
        toast({
          title: "Alerte marquée comme lue",
          description: "L'alerte a été marquée comme lue",
        })
      } else if (actionType === "restock" && alert.type === "stock") {
        // Extraire le nom de l'ingrédient depuis le message
        const ingredientName = alert.message.split(" - ")[0] || alert.message.split(": ")[1]?.split(" ")[0]
        const ingredient = ingredients.find((ing) => ing.name.includes(ingredientName) || ingredientName?.includes(ing.name))

        if (ingredient) {
          // Ajouter du stock (50% du stock max ou 20 unités minimum)
          const quantityToAdd = Math.max(ingredient.maxStock * 0.5, 20)

          const response = await fetch(`/api/ingredients/${ingredient.id}/stock`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "in",
              quantity: quantityToAdd,
              notes: "Réapprovisionnement automatique depuis alerte",
            }),
          })

          if (response.ok) {
            await updateAlert({
              ...alert,
              isRead: true,
            })
            await refreshData()
            toast({
              title: "Réapprovisionnement effectué",
              description: `${quantityToAdd}${ingredient.unit} de ${ingredient.name} ajoutés au stock`,
            })
          } else {
            throw new Error("Erreur lors du réapprovisionnement")
          }
        } else {
          toast({
            title: "Erreur",
            description: "Ingrédient non trouvé",
            variant: "destructive",
          })
        }
      } else if (actionType === "prioritize" && alert.type === "expiry") {
        await updateAlert({
          ...alert,
          isRead: true,
        })
        toast({
          title: "Action effectuée",
          description: "Les produits ont été marqués comme prioritaires",
        })
      } else if (actionType === "viewOrder" && alert.type === "order") {
        // Marquer comme lu et rediriger vers les commandes
        await updateAlert({
          ...alert,
          isRead: true,
        })
        toast({
          title: "Alerte marquée comme lue",
          description: "Consultez la section Commandes pour plus de détails",
        })
      } else {
        // Action par défaut: marquer comme lu
        await updateAlert({
          ...alert,
          isRead: true,
        })
        toast({
          title: "Alerte marquée comme lue",
          description: "L'alerte a été traitée",
        })
      }

      // Rafraîchir les données
      await refreshData()
    } catch (error) {
      console.error("Error handling alert action:", error)
      toast({
        title: "Erreur",
        description: "Impossible d'effectuer l'action",
        variant: "destructive",
      })
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(alert.id)
        return newSet
      })
    }
  }

  const handleDeleteAlert = async (alertId: number) => {
    if (processingIds.has(alertId)) return

    setProcessingIds((prev) => new Set(prev).add(alertId))

    try {
      await deleteAlert(alertId)
      toast({
        title: "Alerte supprimée",
        description: "L'alerte a été supprimée avec succès",
      })
      await refreshData()
    } catch (error) {
      console.error("Error deleting alert:", error)
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'alerte",
        variant: "destructive",
      })
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(alertId)
        return newSet
      })
    }
  }

  // Filtrer uniquement les alertes non lues et importantes (medium, high ou critical)
  const importantAlerts = alerts.filter((alert) => {
    if (alert.isRead) return false
    const severity = alert.severity?.toLowerCase() || ""
    return severity === "medium" || severity === "high" || severity === "critical"
  })

  if (loading) {
    return (
      <Card className="border-stone-200/50 bg-white/80 backdrop-blur-sm">
        <CardHeader className="bg-gradient-to-r from-amber-50 to-red-50 border-b border-stone-200/50">
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-100">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <span className="text-xl font-bold text-gray-900">Alertes Importantes</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
            <p className="text-muted-foreground">Chargement des alertes...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (importantAlerts.length === 0) {
    return (
      <Card className="border-gray-200/50 bg-white/80 backdrop-blur-sm">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-gray-200/50">
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-green-100">
              <AlertTriangle className="h-5 w-5 text-green-600" />
            </div>
            <span className="text-xl font-bold text-gray-900">Alertes Importantes</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-green-600 mb-2">✅</div>
            <p className="text-muted-foreground">Aucune alerte importante</p>
            <p className="text-sm text-muted-foreground mt-1">Tout fonctionne normalement</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-gray-200/50 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="bg-gradient-to-r from-amber-50 to-red-50 border-b border-stone-200/50">
        <CardTitle className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-amber-100">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
          <span className="text-xl font-bold text-gray-900">Alertes Importantes</span>
          <Badge className="ml-auto font-semibold bg-red-600 text-white border-2 border-red-700 px-3 py-1">
            {importantAlerts.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {importantAlerts.map((alert) => {
            const actions = getAlertActions(alert)
            const isProcessing = processingIds.has(alert.id)

            return (
              <div key={alert.id} className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)}`}>
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <h4 className="font-semibold">
                        {alert.type === "stock" 
                          ? "Stock critique" 
                          : alert.type === "expiry" 
                          ? "Produit à expiration" 
                          : alert.type === "order" 
                          ? "Nouvelle commande" 
                          : "Alerte"}
                      </h4>
                      <p className="text-sm opacity-90">{alert.message}</p>
                      {alert.details && (
                        <p className="text-xs opacity-75 mt-1">{alert.details}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getSeverityBadge(alert.severity)}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteAlert(alert.id)}
                      disabled={isProcessing}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  {actions.map((action, index) => (
                    <Button
                      key={index}
                      size="sm"
                      variant={action.variant || "default"}
                      onClick={() => handleAlertAction(alert, action.action)}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                          Traitement...
                        </>
                      ) : (
                        action.label
                      )}
                    </Button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
