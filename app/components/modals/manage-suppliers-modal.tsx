"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Search, Phone, Mail } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import AddSupplierModal from "./add-supplier-modal"

interface ManageSuppliersModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ManageSuppliersModal({ isOpen, onClose }: ManageSuppliersModalProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [showAddModal, setShowAddModal] = useState(false)
  const [suppliers, setSuppliers] = useState([
    {
      id: 1,
      name: "Moulin Dupont",
      contactPerson: "Jean Dupont",
      email: "contact@moulindupont.fr",
      phone: "01.23.45.67.89",
      city: "Paris",
      created_at: "2024-01-15",
    },
    {
      id: 2,
      name: "Laiterie Locale",
      contactPerson: "Marie Martin",
      email: "marie@laiterielocale.fr",
      phone: "01.98.76.54.32",
      city: "Lyon",
      created_at: "2024-01-15",
    },
    {
      id: 3,
      name: "Chocolaterie Martin",
      contactPerson: "Pierre Martin",
      email: "pierre@chocolateriemartin.fr",
      phone: "01.11.22.33.44",
      city: "Marseille",
      created_at: "2024-01-15",
    },
  ])

  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.city.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddSupplier = (newSupplier: any) => {
    setSuppliers([...suppliers, newSupplier])
  }

  const handleDeleteSupplier = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce fournisseur ?")) {
      setSuppliers(suppliers.filter((sup) => sup.id !== id))
      toast({
        title: "Fournisseur supprimé",
        description: "Le fournisseur a été supprimé avec succès.",
      })
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[1000px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gestion des Fournisseurs</DialogTitle>
            <DialogDescription>Gérez vos fournisseurs et leurs informations de contact.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Barre de recherche et bouton d'ajout */}
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un fournisseur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Button onClick={() => setShowAddModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nouveau fournisseur
              </Button>
            </div>

            {/* Tableau des fournisseurs */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entreprise</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Ville</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSuppliers.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell className="font-medium">{supplier.name}</TableCell>
                      <TableCell>{supplier.contactPerson}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                          {supplier.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                          {supplier.phone}
                        </div>
                      </TableCell>
                      <TableCell>{supplier.city}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteSupplier(supplier.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredSuppliers.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">Aucun fournisseur trouvé.</div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AddSupplierModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSupplierAdded={handleAddSupplier}
      />
    </>
  )
}
