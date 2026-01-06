"use client"

import { useState, useEffect } from "react"
import { Bell, Loader2, CheckCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useToast } from "@/hooks/use-toast"
import { useAlerts } from "@/contexts/data-context"

export function Notifications() {
  const { alerts, loading, updateAlert, refreshData } = useAlerts()
  const { toast } = useToast()
  const [processingIds, setProcessingIds] = useState<Set<number>>(new Set())

  // Rafraîchir les données toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData()
    }, 30000)
    return () => clearInterval(interval)
  }, [refreshData])

  const unreadCount = alerts.filter((a) => !a.isRead).length
  const recentAlerts = alerts
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  const markAsRead = async (alert: any) => {
    if (processingIds.has(alert.id)) return

    setProcessingIds((prev) => new Set(prev).add(alert.id))

    try {
      await updateAlert({
        ...alert,
        isRead: true,
      })
      await refreshData()
    } catch (error) {
      console.error("Error marking alert as read:", error)
      toast({
        title: "Erreur",
        description: "Impossible de marquer la notification comme lue",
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

  const markAllAsRead = async () => {
    const unreadAlerts = alerts.filter((a) => !a.isRead)
    
    try {
      await Promise.all(
        unreadAlerts.map((alert) =>
          updateAlert({
            ...alert,
            isRead: true,
          })
        )
      )
      await refreshData()
      toast({
        title: "Toutes les notifications marquées comme lues",
        description: `${unreadAlerts.length} notification(s) marquée(s) comme lue(s)`,
      })
    } catch (error) {
      console.error("Error marking all alerts as read:", error)
      toast({
        title: "Erreur",
        description: "Impossible de marquer toutes les notifications comme lues",
        variant: "destructive",
      })
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "text-red-600 bg-red-50 border-red-200"
      case "high":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "low":
        return "text-blue-600 bg-blue-50 border-blue-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "stock":
        return "Stock"
      case "expiry":
        return "Expiration"
      case "order":
        return "Commande"
      case "production":
        return "Production"
      default:
        return type
    }
  }

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "À l'instant"
    if (minutes < 60) return `Il y a ${minutes}m`
    if (hours < 24) return `Il y a ${hours}h`
    if (days < 7) return `Il y a ${days}j`
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative bg-transparent">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {unreadCount} non lue{unreadCount > 1 ? "s" : ""}
              </Badge>
            )}
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation()
                  markAllAsRead()
                }}
              >
                <CheckCheck className="h-3 w-3 mr-1" />
                Tout marquer comme lu
              </Button>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[400px]">
          {loading ? (
            <div className="p-4 text-center">
              <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Chargement...</p>
            </div>
          ) : recentAlerts.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune notification</p>
            </div>
          ) : (
            recentAlerts.map((alert) => {
              const isProcessing = processingIds.has(alert.id)
              return (
                <DropdownMenuItem
                  key={alert.id}
                  className={`flex flex-col items-start p-3 cursor-pointer relative ${
                    !alert.isRead ? "bg-blue-50 border-l-2 border-l-blue-500" : ""
                  }`}
                  onClick={() => !alert.isRead && !isProcessing && markAsRead(alert)}
                  disabled={isProcessing}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                        {getTypeLabel(alert.type)}
                      </Badge>
                      {!alert.isRead && (
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(alert.createdAt)}</span>
                  </div>
                  <p className="text-sm font-medium w-full">{alert.message}</p>
                  {alert.details && (
                    <p className="text-xs text-muted-foreground mt-1 w-full">{alert.details}</p>
                  )}
                  {isProcessing && (
                    <div className="absolute top-2 right-2">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  )}
                </DropdownMenuItem>
              )
            })
          )}
        </ScrollArea>
        {recentAlerts.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="p-2 text-center">
              <p className="text-xs text-muted-foreground">
                {alerts.length > 10 ? `Affichage de 10 sur ${alerts.length} notifications` : `${alerts.length} notification${alerts.length > 1 ? "s" : ""}`}
              </p>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
