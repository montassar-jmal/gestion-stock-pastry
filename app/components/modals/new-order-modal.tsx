"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useOrders, useClients, useRecipes } from "@/contexts/data-context"
import { Loader2, Plus, X } from "lucide-react"

interface NewOrderModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function NewOrderModal({ isOpen, onClose }: NewOrderModalProps) {
  const { toast } = useToast()
  const { addOrder } = useOrders()
  const { clients } = useClients()
  const { recipes } = useRecipes()

  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    clientId: "",
    deliveryDate: "",
    notes: "",
  })

  const [orderItems, setOrderItems] = useState<Array<{ recipeId: string; quantity: string }>>([
    { recipeId: "", quantity: "" },
  ])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)

    try {
      const items = orderItems
        .filter((item) => item.recipeId && item.quantity)
        .map((item) => ({
          recipeId: Number.parseInt(item.recipeId),
          quantity: Number.parseInt(item.quantity),
        }))

      // Récupérer le premier client si non fourni
      const defaultClientId = clients && clients.length > 0 ? clients[0].id : 1

      await addOrder({
        clientId: formData.clientId ? Number.parseInt(formData.clientId) : defaultClientId,
        deliveryDate: formData.deliveryDate ? new Date(formData.deliveryDate) : new Date(),
        notes: formData.notes || undefined,
        status: "pending" as const,
        totalAmount: 0,
        items: items.length > 0 ? items : [],
      } as any)

      toast({
        title: "Succès",
        description: "Commande créée avec succès",
      })

      setFormData({
        clientId: "",
        deliveryDate: "",
        notes: "",
      })
      setOrderItems([{ recipeId: "", quantity: "" }])
      onClose()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de créer la commande",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const addItemRow = () => {
    setOrderItems([...orderItems, { recipeId: "", quantity: "" }])
  }

  const removeItemRow = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: string, value: string) => {
    const updated = [...orderItems]
    updated[index] = { ...updated[index], [field]: value }
    setOrderItems(updated)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nouvelle commande</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client">Client</Label>
            <Select value={formData.clientId} onValueChange={(value) => setFormData({ ...formData, clientId: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un client (optionnel)" />
              </SelectTrigger>
              <SelectContent>
                {clients?.map((client) => (
                  <SelectItem key={client.id} value={client.id.toString()}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deliveryDate">Date de livraison</Label>
            <Input
              id="deliveryDate"
              type="date"
              value={formData.deliveryDate}
              onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Notes sur la commande..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Articles</Label>
              <Button type="button" size="sm" variant="outline" onClick={addItemRow}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
            </div>

            <div className="space-y-2">
              {orderItems.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <Select value={item.recipeId} onValueChange={(value) => updateItem(index, "recipeId", value)}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Sélectionner une recette" />
                    </SelectTrigger>
                    <SelectContent>
                      {recipes?.map((recipe) => (
                        <SelectItem key={recipe.id} value={recipe.id.toString()}>
                          {recipe.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, "quantity", e.target.value)}
                    placeholder="Quantité"
                    className="w-32"
                  />

                  {orderItems.length > 1 && (
                    <Button type="button" size="sm" variant="ghost" onClick={() => removeItemRow(index)}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Créer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
