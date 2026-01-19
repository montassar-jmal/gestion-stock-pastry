"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import { useIngredients } from "@/contexts/data-context"

interface AddStockModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function AddStockModal({ isOpen, onClose }: AddStockModalProps) {
  const { ingredients, updateStock } = useIngredients()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    ingredient: "",
    quantity: "",
    price: "",
    supplier: "",
    expiryDate: "",
    batchNumber: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.ingredient || !formData.quantity) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un ingrédient et saisir une quantité",
        variant: "destructive",
      })
      return
    }

    const quantity = Number.parseFloat(formData.quantity)
    if (quantity <= 0) {
      toast({
        title: "Erreur",
        description: "La quantité doit être supérieure à 0",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      await updateStock(
        Number.parseInt(formData.ingredient),
        quantity,
        "in",
        `Réception - ${formData.supplier || "Fournisseur non spécifié"} - Lot: ${formData.batchNumber || "N/A"}`,
      )

      toast({
        title: "Stock ajouté",
        description: `${formData.quantity} ajouté au stock avec succès.`,
      })

      // Reset form
      setFormData({
        ingredient: "",
        quantity: "",
        price: "",
        supplier: "",
        expiryDate: "",
        batchNumber: "",
      })

      onClose()

      // Force refresh of all components
      setTimeout(() => {
        window.dispatchEvent(new Event("stock-updated"))
      }, 100)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter le stock.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFormData({
      ingredient: "",
      quantity: "",
      price: "",
      supplier: "",
      expiryDate: "",
      batchNumber: "",
    })
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Ajouter du Stock</DialogTitle>
          <DialogDescription>Enregistrez une nouvelle réception de marchandises.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="ingredient" className="text-right">
                Ingrédient
              </Label>
              <Select
                value={formData.ingredient}
                onValueChange={(value) => setFormData({ ...formData, ingredient: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Sélectionner un ingrédient" />
                </SelectTrigger>
                <SelectContent>
                  {ingredients.map((ingredient) => (
                      <SelectItem key={ingredient.id} value={ingredient.id.toString()}>
                      {ingredient.name} (Stock actuel: {ingredient.currentStock} {ingredient.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quantity" className="text-right">
                Quantité
              </Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                min="0.01"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="price" className="text-right">
                Prix total (DT)
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="supplier" className="text-right">
                Fournisseur
              </Label>
              <Input
                id="supplier"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                className="col-span-3"
                placeholder="Nom du fournisseur"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="expiryDate" className="text-right">
                Date d'expiration
              </Label>
              <Input
                id="expiryDate"
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="batchNumber" className="text-right">
                N° de lot
              </Label>
              <Input
                id="batchNumber"
                value={formData.batchNumber}
                onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                className="col-span-3"
                placeholder="Numéro de lot"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Ajout en cours..." : "Ajouter au stock"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
