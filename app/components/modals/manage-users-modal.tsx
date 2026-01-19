"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Trash2, UserPlus } from "lucide-react"

interface ManageUsersModalProps {
  isOpen: boolean
  onClose: () => void
}

interface User {
  id: number
  name: string
  email: string
  role: "admin" | "manager" | "baker"
  status: "active" | "inactive"
}

export default function ManageUsersModal({ isOpen, onClose }: ManageUsersModalProps) {
  const { toast } = useToast()

  const [loading, setLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [users, setUsers] = useState<User[]>([
    { id: 1, name: "Admin", email: "admin@patisserie.com", role: "admin", status: "active" },
    { id: 2, name: "Manager", email: "manager@patisserie.com", role: "manager", status: "active" },
    { id: 3, name: "Baker", email: "baker@patisserie.com", role: "baker", status: "active" },
  ])

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "baker" as "admin" | "manager" | "baker",
  })

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email) {
      toast({
        title: "Erreur",
        description: "Tous les champs sont obligatoires",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const newUser: User = {
        id: users.length + 1,
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: "active",
      }

      setUsers([...users, newUser])

      toast({
        title: "Succès",
        description: "Utilisateur ajouté avec succès",
      })

      setFormData({
        name: "",
        email: "",
        role: "baker",
      })
      setShowAddForm(false)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter l'utilisateur",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      return
    }

    setUsers(users.filter((user) => user.id !== id))

    toast({
      title: "Succès",
      description: "Utilisateur supprimé",
    })
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-red-600 text-white font-semibold px-2 py-1 border-2 border-red-700">Admin</Badge>
      case "manager":
        return <Badge className="bg-blue-600 text-white font-semibold px-2 py-1 border-2 border-blue-700">Manager</Badge>
      case "baker":
        return <Badge className="bg-green-600 text-white font-semibold px-2 py-1 border-2 border-green-700">Baker</Badge>
      default:
        return <Badge>{role}</Badge>
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gérer l'équipe</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add user button/form */}
          {!showAddForm ? (
            <Button onClick={() => setShowAddForm(true)} className="w-full">
              <UserPlus className="h-4 w-4 mr-2" />
              Ajouter un utilisateur
            </Button>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleAddUser} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Nom
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Nom complet"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@example.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Rôle</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value: any) => setFormData({ ...formData, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin - Accès complet</SelectItem>
                        <SelectItem value="manager">Manager - Gestion quotidienne</SelectItem>
                        <SelectItem value="baker">Baker - Production uniquement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={loading} className="flex-1">
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Ajouter
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                      Annuler
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Users list */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500">Utilisateurs ({users.length})</h3>
            {users.map((user) => (
              <Card key={user.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-sm font-medium">{user.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getRoleBadge(user.role)}
                      <Button size="sm" variant="ghost" onClick={() => handleDeleteUser(user.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Permissions info */}
          <Card className="bg-gray-50">
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Permissions par rôle</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium text-red-600">Admin:</span> Accès complet, gestion des utilisateurs
                </div>
                <div>
                  <span className="font-medium text-blue-600">Manager:</span> Gestion stock, commandes, recettes
                </div>
                <div>
                  <span className="font-medium text-green-600">Baker:</span> Consultation et production uniquement
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
