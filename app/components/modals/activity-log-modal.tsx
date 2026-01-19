"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import {
  Search,
  Filter,
  Download,
  Calendar,
  User,
  Activity,
  ShoppingCart,
  Package,
  Users,
  Settings,
  AlertTriangle,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface ActivityLogModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ActivityLogModal({ isOpen, onClose }: ActivityLogModalProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [actionFilter, setActionFilter] = useState("all")
  const [userFilter, setUserFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("today")

  // Données simulées des activités
  const [activities] = useState([
    {
      id: 1,
      user: { name: "Marie Dubois", avatar: null },
      action: "login",
      description: "Connexion à l'application",
      model_type: null,
      model_id: null,
      ip_address: "192.168.1.100",
      created_at: "2024-02-15T10:30:00",
    },
    {
      id: 2,
      user: { name: "Pierre Martin", avatar: null },
      action: "create_order",
      description: "Création de la commande CMD-2024-001",
      model_type: "Order",
      model_id: 1,
      ip_address: "192.168.1.101",
      created_at: "2024-02-15T10:25:00",
    },
    {
      id: 3,
      user: { name: "Sophie Laurent", avatar: null },
      action: "update_stock",
      description: "Mise à jour du stock de Farine T55",
      model_type: "Ingredient",
      model_id: 1,
      ip_address: "192.168.1.102",
      created_at: "2024-02-15T10:20:00",
    },
    {
      id: 4,
      user: { name: "Jean Dupont", avatar: null },
      action: "create_recipe",
      description: "Création de la recette Éclair au Chocolat Premium",
      model_type: "Recipe",
      model_id: 5,
      ip_address: "192.168.1.103",
      created_at: "2024-02-15T10:15:00",
    },
    {
      id: 5,
      user: { name: "Marie Dubois", avatar: null },
      action: "add_user",
      description: "Ajout de l'utilisateur Thomas Petit",
      model_type: "User",
      model_id: 6,
      ip_address: "192.168.1.100",
      created_at: "2024-02-15T10:10:00",
    },
    {
      id: 6,
      user: { name: "Pierre Martin", avatar: null },
      action: "update_settings",
      description: "Modification des paramètres de notification",
      model_type: "Setting",
      model_id: null,
      ip_address: "192.168.1.101",
      created_at: "2024-02-15T10:05:00",
    },
    {
      id: 7,
      user: { name: "Sophie Laurent", avatar: null },
      action: "delete_ingredient",
      description: "Suppression de l'ingrédient Colorant rouge",
      model_type: "Ingredient",
      model_id: 25,
      ip_address: "192.168.1.102",
      created_at: "2024-02-15T10:00:00",
    },
  ])

  const actionTypes = [
    { value: "all", label: "Toutes les actions" },
    { value: "login", label: "Connexions", icon: User, color: "bg-blue-100 text-blue-800" },
    { value: "create_order", label: "Commandes", icon: ShoppingCart, color: "bg-green-100 text-green-800" },
    { value: "update_stock", label: "Stock", icon: Package, color: "bg-orange-100 text-orange-800" },
    { value: "create_recipe", label: "Recettes", icon: Activity, color: "bg-purple-100 text-purple-800" },
    { value: "add_user", label: "Utilisateurs", icon: Users, color: "bg-indigo-100 text-indigo-800" },
    { value: "update_settings", label: "Paramètres", icon: Settings, color: "bg-gray-100 text-gray-800" },
    { value: "delete_ingredient", label: "Suppressions", icon: AlertTriangle, color: "bg-red-600 text-white border-2 border-red-700" },
  ]

  const users = [
    { value: "all", label: "Tous les utilisateurs" },
    { value: "1", label: "Marie Dubois" },
    { value: "2", label: "Pierre Martin" },
    { value: "3", label: "Sophie Laurent" },
    { value: "4", label: "Jean Dupont" },
  ]

  const dateFilters = [
    { value: "today", label: "Aujourd'hui" },
    { value: "yesterday", label: "Hier" },
    { value: "week", label: "Cette semaine" },
    { value: "month", label: "Ce mois" },
    { value: "all", label: "Toutes les dates" },
  ]

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch =
      activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.user.name.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesAction = actionFilter === "all" || activity.action === actionFilter
    const matchesUser =
      userFilter === "all" || activity.user.name.includes(users.find((u) => u.value === userFilter)?.label || "")

    return matchesSearch && matchesAction && matchesUser
  })

  const getActionBadge = (action: string) => {
    const actionType = actionTypes.find((a) => a.value === action)
    if (!actionType || !actionType.color) return <Badge>{action}</Badge>

    const Icon = actionType.icon
    return (
      <Badge className={actionType.color}>
        {Icon && <Icon className="h-3 w-3 mr-1" />}
        {actionType.label}
      </Badge>
    )
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n.charAt(0))
      .join("")
      .toUpperCase()
  }

  const handleExport = () => {
    toast({
      title: "Export en cours",
      description: "Le journal d'activité est en cours d'export...",
    })
  }

  const getActivityStats = () => {
    const today = new Date().toDateString()
    const todayActivities = activities.filter((a) => new Date(a.created_at).toDateString() === today)

    return {
      total: activities.length,
      today: todayActivities.length,
      users: new Set(activities.map((a) => a.user.name)).size,
      actions: new Set(activities.map((a) => a.action)).size,
    }
  }

  const stats = getActivityStats()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[1200px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Journal d'Activité
          </DialogTitle>
          <DialogDescription>Consultez l'historique des actions effectuées dans l'application.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Statistiques rapides */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Activity className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total activités</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold text-green-600">{stats.today}</p>
                    <p className="text-xs text-muted-foreground">Aujourd'hui</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-purple-600" />
                  <div>
                    <p className="text-2xl font-bold text-purple-600">{stats.users}</p>
                    <p className="text-xs text-muted-foreground">Utilisateurs actifs</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-orange-600" />
                  <div>
                    <p className="text-2xl font-bold text-orange-600">{stats.actions}</p>
                    <p className="text-xs text-muted-foreground">Types d'actions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filtres */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une activité..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {actionTypes.map((action) => (
                    <SelectItem key={action.value} value={action.value}>
                      {action.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.value} value={user.value}>
                      {user.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dateFilters.map((date) => (
                    <SelectItem key={date.value} value={date.value}>
                      {date.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>
          </div>

          {/* Tableau des activités */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Date/Heure</TableHead>
                  <TableHead>Adresse IP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivities.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={activity.user.avatar || undefined} />
                          <AvatarFallback className="text-xs">{getInitials(activity.user.name)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{activity.user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getActionBadge(activity.action)}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{activity.description}</p>
                        {activity.model_type && (
                          <p className="text-sm text-muted-foreground">
                            {activity.model_type} #{activity.model_id}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">{new Date(activity.created_at).toLocaleDateString("fr-FR")}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(activity.created_at).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-2 py-1 rounded">{activity.ip_address}</code>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredActivities.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Aucune activité trouvée pour les filtres sélectionnés.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
