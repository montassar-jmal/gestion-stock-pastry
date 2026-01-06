"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useCategories } from "@/contexts/data-context"
import { Loader2, Plus, Trash2, Edit2, Check, X } from "lucide-react"

interface ManageCategoriesModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ManageCategoriesModal({ isOpen, onClose }: ManageCategoriesModalProps) {
  const { toast } = useToast()
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories()

  const [loading, setLoading] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingName, setEditingName] = useState("")

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newCategoryName.trim()) {
      return
    }

    setLoading(true)

    try {
      await addCategory({ name: newCategoryName })

      toast({
        title: "Succès",
        description: "Catégorie ajoutée avec succès",
      })

      setNewCategoryName("")
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la catégorie",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateCategory = async (id: number) => {
    if (!editingName.trim()) {
      return
    }

    setLoading(true)

    try {
      const category = categories?.find((c) => c.id === id)
      if (!category) return

      await updateCategory({
        ...category,
        name: editingName,
      })

      toast({
        title: "Succès",
        description: "Catégorie mise à jour",
      })

      setEditingId(null)
      setEditingName("")
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour la catégorie",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCategory = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette catégorie ?")) {
      return
    }

    setLoading(true)

    try {
      await deleteCategory(id)

      toast({
        title: "Succès",
        description: "Catégorie supprimée",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la catégorie",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const startEditing = (id: number, name: string) => {
    setEditingId(id)
    setEditingName(name)
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditingName("")
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gérer les catégories</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add new category */}
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="newCategory" className="sr-only">
                Nouvelle catégorie
              </Label>
              <Input
                id="newCategory"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Nom de la nouvelle catégorie..."
                disabled={loading}
              />
            </div>
            <Button type="submit" disabled={loading || !newCategoryName.trim()}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span className="ml-2">Ajouter</span>
            </Button>
          </form>

          {/* Categories list */}
          <div className="space-y-2">
            {categories?.map((category) => (
              <Card key={category.id}>
                <CardContent className="p-4">
                  {editingId === category.id ? (
                    <div className="flex gap-2">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="flex-1"
                        autoFocus
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleUpdateCategory(category.id)}
                        disabled={loading}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={cancelEditing} disabled={loading}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{category.name}</span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => startEditing(category.id, category.name)}
                          disabled={loading}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteCategory(category.id)}
                          disabled={loading}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
