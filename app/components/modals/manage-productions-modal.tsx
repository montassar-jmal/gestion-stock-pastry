"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Search, Eye, Trash2, CheckCircle, Clock, AlertCircle, Download } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useToast } from "@/hooks/use-toast"

interface ManageProductionsModalProps {
  isOpen: boolean
  onClose: () => void
}

interface Production {
  id: string
  date: string
  shift: string
  baker: string
  status: "planned" | "in_progress" | "completed" | "cancelled"
  items: Array<{
    recipeName: string
    quantity: number
    unit: string
    produced?: number
  }>
  notes?: string
  createdAt: string
}

export default function ManageProductionsModal({ isOpen, onClose }: ManageProductionsModalProps) {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState<Date>()
  const [selectedProduction, setSelectedProduction] = useState<Production | null>(null)

  // Mock data
  const [productions, setProductions] = useState<Production[]>([
    {
      id: "1",
      date: "2024-01-15",
      shift: "Matin (5h-13h)",
      baker: "Pierre Martin",
      status: "completed",
      items: [
        { recipeName: "Croissant", quantity: 50, unit: "pièces", produced: 48 },
        { recipeName: "Pain au chocolat", quantity: 30, unit: "pièces", produced: 30 },
      ],
      notes: "Production normale",
      createdAt: "2024-01-14T10:00:00Z",
    },
    {
      id: "2",
      date: "2024-01-16",
      shift: "Matin (5h-13h)",
      baker: "Marie Dubois",
      status: "in_progress",
      items: [
        { recipeName: "Baguette", quantity: 40, unit: "pièces", produced: 25 },
        { recipeName: "Tarte aux pommes", quantity: 8, unit: "parts", produced: 0 },
      ],
      createdAt: "2024-01-15T14:30:00Z",
    },
    {
      id: "3",
      date: "2024-01-17",
      shift: "Après-midi (13h-21h)",
      baker: "Jean Lefebvre",
      status: "planned",
      items: [{ recipeName: "Éclair au chocolat", quantity: 24, unit: "pièces" }],
      notes: "Commande spéciale pour événement",
      createdAt: "2024-01-16T09:15:00Z",
    },
  ])

  const getStatusBadge = (status: Production["status"]) => {
    const statusConfig = {
      planned: { label: "Planifiée", variant: "secondary" as const, icon: Clock },
      in_progress: { label: "En cours", variant: "default" as const, icon: AlertCircle },
      completed: { label: "Terminée", variant: "default" as const, icon: CheckCircle },
      cancelled: { label: "Annulée", variant: "destructive" as const, icon: Trash2 },
    }

    const config = statusConfig[status]
    const Icon = config.icon

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    )
  }

  const updateProductionStatus = (id: string, newStatus: Production["status"]) => {
    setProductions((prev) => prev.map((prod) => (prod.id === id ? { ...prod, status: newStatus } : prod)))

    toast({
      title: "Statut mis à jour",
      description: `Production ${id} mise à jour avec succès`,
    })
  }

  const deleteProduction = (id: string) => {
    setProductions((prev) => prev.filter((prod) => prod.id !== id))
    toast({
      title: "Production supprimée",
      description: "La production a été supprimée avec succès",
    })
  }

  const exportProductions = () => {
    // Mock export functionality
    const csvContent = productions
      .map((prod) => `${prod.date},${prod.shift},${prod.baker},${prod.status},${prod.items.length} articles`)
      .join("\n")

    toast({
      title: "Export réussi",
      description: "Les données ont été exportées avec succès",
    })
  }

  const filteredProductions = productions.filter((prod) => {
    const matchesSearch =
      prod.baker.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.items.some((item) => item.recipeName.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = statusFilter === "all" || prod.status === statusFilter
    const matchesDate = !dateFilter || prod.date === format(dateFilter, "yyyy-MM-dd")

    return matchesSearch && matchesStatus && matchesDate
  })

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Gérer les Productions
            <Button onClick={exportProductions} size="sm" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>
          </DialogTitle>
        </DialogHeader>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher par boulanger ou recette..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrer par statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="planned">Planifiées</SelectItem>
              <SelectItem value="in_progress">En cours</SelectItem>
              <SelectItem value="completed">Terminées</SelectItem>
              <SelectItem value="cancelled">Annulées</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[200px] justify-start bg-transparent">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateFilter ? format(dateFilter, "dd/MM/yyyy", { locale: fr }) : "Filtrer par date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={dateFilter} onSelect={setDateFilter} initialFocus />
            </PopoverContent>
          </Popover>

          {(searchTerm || statusFilter !== "all" || dateFilter) && (
            <Button
              variant="ghost"
              onClick={() => {
                setSearchTerm("")
                setStatusFilter("all")
                setDateFilter(undefined)
              }}
            >
              Réinitialiser
            </Button>
          )}
        </div>

        {/* Productions List */}
        <div className="space-y-4">
          {filteredProductions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Aucune production trouvée</div>
          ) : (
            filteredProductions.map((production) => (
              <div key={production.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">
                        {format(new Date(production.date), "dd/MM/yyyy", { locale: fr })}
                      </h3>
                      {getStatusBadge(production.status)}
                      <span className="text-sm text-gray-500">{production.shift}</span>
                    </div>

                    <div className="text-sm text-gray-600 mb-2">
                      <strong>Boulanger:</strong> {production.baker}
                    </div>

                    <div className="text-sm text-gray-600 mb-2">
                      <strong>Articles:</strong>{" "}
                      {production.items.map((item) => `${item.recipeName} (${item.quantity} ${item.unit})`).join(", ")}
                    </div>

                    {production.notes && (
                      <div className="text-sm text-gray-600">
                        <strong>Notes:</strong> {production.notes}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSelectedProduction(production)}>
                      <Eye className="h-4 w-4" />
                    </Button>

                    {production.status === "planned" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateProductionStatus(production.id, "in_progress")}
                      >
                        Démarrer
                      </Button>
                    )}

                    {production.status === "in_progress" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateProductionStatus(production.id, "completed")}
                      >
                        Terminer
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteProduction(production.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Production Details Modal */}
        {selectedProduction && (
          <Dialog open={!!selectedProduction} onOpenChange={() => setSelectedProduction(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Détails de la Production</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <strong>Date:</strong> {format(new Date(selectedProduction.date), "dd/MM/yyyy", { locale: fr })}
                  </div>
                  <div>
                    <strong>Équipe:</strong> {selectedProduction.shift}
                  </div>
                  <div>
                    <strong>Boulanger:</strong> {selectedProduction.baker}
                  </div>
                  <div>
                    <strong>Statut:</strong> {getStatusBadge(selectedProduction.status)}
                  </div>
                </div>

                <div>
                  <strong>Articles à produire:</strong>
                  <div className="mt-2 space-y-2">
                    {selectedProduction.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span>{item.recipeName}</span>
                        <span>
                          {item.produced !== undefined ? `${item.produced}/${item.quantity}` : item.quantity}{" "}
                          {item.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedProduction.notes && (
                  <div>
                    <strong>Notes:</strong>
                    <p className="mt-1 text-gray-600">{selectedProduction.notes}</p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
