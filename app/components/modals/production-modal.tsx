"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Plus, Minus } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useToast } from "@/hooks/use-toast"

interface ProductionModalProps {
  isOpen: boolean
  onClose: () => void
}

interface ProductionItem {
  recipeId: string
  recipeName: string
  quantity: number
  unit: string
}

export default function ProductionModal({ isOpen, onClose }: ProductionModalProps) {
  const { toast } = useToast()
  const [date, setDate] = useState<Date>()
  const [shift, setShift] = useState("")
  const [baker, setBaker] = useState("")
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState<ProductionItem[]>([{ recipeId: "", recipeName: "", quantity: 1, unit: "pièces" }])

  // Mock data for recipes
  const recipes = [
    { id: "1", name: "Croissant", unit: "pièces" },
    { id: "2", name: "Pain au chocolat", unit: "pièces" },
    { id: "3", name: "Baguette", unit: "pièces" },
    { id: "4", name: "Tarte aux pommes", unit: "parts" },
    { id: "5", name: "Éclair au chocolat", unit: "pièces" },
  ]

  const bakers = ["Pierre Martin", "Marie Dubois", "Jean Lefebvre", "Sophie Bernard"]

  const shifts = [
    { value: "morning", label: "Matin (5h-13h)" },
    { value: "afternoon", label: "Après-midi (13h-21h)" },
    { value: "night", label: "Nuit (21h-5h)" },
  ]

  const addItem = () => {
    setItems([...items, { recipeId: "", recipeName: "", quantity: 1, unit: "pièces" }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  const updateItem = (index: number, field: keyof ProductionItem, value: string | number) => {
    const newItems = [...items]
    if (field === "recipeId") {
      const recipe = recipes.find((r) => r.id === value)
      if (recipe) {
        newItems[index] = {
          ...newItems[index],
          recipeId: recipe.id,
          recipeName: recipe.name,
          unit: recipe.unit,
        }
      }
    } else {
      newItems[index] = { ...newItems[index], [field]: value }
    }
    setItems(newItems)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Here you would typically send the data to your API
    console.log({
      date,
      shift,
      baker,
      notes,
      items: items.filter((item) => item.recipeId),
    })

    toast({
      title: "Production planifiée",
      description: `Production planifiée pour le ${date ? format(date, "dd/MM/yyyy", { locale: fr }) : "date non définie"}`,
    })

    // Reset form
    setDate(undefined)
    setShift("")
    setBaker("")
    setNotes("")
    setItems([{ recipeId: "", recipeName: "", quantity: 1, unit: "pièces" }])
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Planifier une Production</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Date and Shift */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date de production</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "dd/MM/yyyy", { locale: fr }) : "Sélectionner une date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shift">Équipe</Label>
              <Select value={shift} onValueChange={setShift}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une équipe" />
                </SelectTrigger>
                <SelectContent>
                  {shifts.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Baker */}
          <div className="space-y-2">
            <Label htmlFor="baker">Boulanger responsable</Label>
            <Select value={baker} onValueChange={setBaker}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un boulanger" />
              </SelectTrigger>
              <SelectContent>
                {bakers.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Production Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Articles à produire</Label>
              <Button type="button" onClick={addItem} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="flex items-end gap-3 p-3 border rounded-lg">
                  <div className="flex-1">
                    <Label htmlFor={`recipe-${index}`}>Recette</Label>
                    <Select value={item.recipeId} onValueChange={(value) => updateItem(index, "recipeId", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une recette" />
                      </SelectTrigger>
                      <SelectContent>
                        {recipes.map((recipe) => (
                          <SelectItem key={recipe.id} value={recipe.id}>
                            {recipe.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="w-24">
                    <Label htmlFor={`quantity-${index}`}>Quantité</Label>
                    <Input
                      id={`quantity-${index}`}
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, "quantity", Number.parseInt(e.target.value) || 1)}
                    />
                  </div>

                  <div className="w-20">
                    <Label>Unité</Label>
                    <div className="h-10 flex items-center text-sm text-gray-600">{item.unit}</div>
                  </div>

                  {items.length > 1 && (
                    <Button
                      type="button"
                      onClick={() => removeItem(index)}
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optionnel)</Label>
            <Textarea
              id="notes"
              placeholder="Instructions spéciales, remarques..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit">Planifier la production</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
