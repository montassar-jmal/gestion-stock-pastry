"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface AddAdvanceModalProps {
  isOpen: boolean
  onClose: () => void
  employeeId: number
  employeeName: string
  onAdvanceAdded: () => void
}

export default function AddAdvanceModal({
  isOpen,
  onClose,
  employeeId,
  employeeName,
  onAdvanceAdded,
}: AddAdvanceModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: "",
    advanceDate: new Date().toISOString().split("T")[0],
    reason: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const amount = Number.parseFloat(formData.amount) || 0
    if (amount <= 0) {
      toast({
        title: "Erreur",
        description: "Le montant doit être supérieur à 0",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/employees/${employeeId}/advances`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amount,
          advanceDate: formData.advanceDate,
          reason: formData.reason || null,
          status: "approved",
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Erreur lors de l'ajout de l'acompte")
      }

      toast({
        title: "Succès",
        description: `Acompte de ${amount.toFixed(2)} DT ajouté avec succès`,
      })

      setFormData({
        amount: "",
        advanceDate: new Date().toISOString().split("T")[0],
        reason: "",
      })

      onAdvanceAdded()
      onClose()
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible d'ajouter l'acompte",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Ajouter un acompte</DialogTitle>
          <DialogDescription>
            Ajouter un acompte pour {employeeName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Montant (DT) *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="advanceDate">Date</Label>
            <Input
              id="advanceDate"
              type="date"
              value={formData.advanceDate}
              onChange={(e) => setFormData({ ...formData, advanceDate: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Raison</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Raison de l'acompte..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Ajouter
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

