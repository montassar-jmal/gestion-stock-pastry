"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Plus, Minus, DollarSign, Package } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface UpdateArticleStockModalProps {
  isOpen: boolean
  onClose: () => void
  recipeId: number
  currentStock: number
  currentPrice: number
  servings: number
  onStockUpdated: () => void
}

export default function UpdateArticleStockModal({
  isOpen,
  onClose,
  recipeId,
  currentStock,
  currentPrice,
  servings,
  onStockUpdated,
}: UpdateArticleStockModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [quantity, setQuantity] = useState("")
  const [price, setPrice] = useState("")
  const [action, setAction] = useState<"add" | "remove" | "set">("add")
  const [activeTab, setActiveTab] = useState<"stock" | "price">("stock")

  useEffect(() => {
    if (isOpen) {
      setQuantity("")
      setPrice(currentPrice.toFixed(2))
      setAction("add")
      setActiveTab("stock")
    }
  }, [isOpen, currentPrice])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)

    try {
      // Mettre à jour le stock si on est dans l'onglet stock
      if (activeTab === "stock") {
        const qty = Number.parseInt(quantity)
        if (isNaN(qty) || qty <= 0) {
          toast({
            title: "Erreur",
            description: "Veuillez entrer une quantité valide",
            variant: "destructive",
          })
          setLoading(false)
          return
        }

        if (action === "set") {
          // Définir le stock à une valeur spécifique
          const response = await fetch(`/api/article-stock/${recipeId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ stockPieces: qty }),
          })

          if (!response.ok) {
            throw new Error("Erreur lors de la mise à jour du stock")
          }
        } else {
          // Ajouter ou retirer du stock
          const response = await fetch(`/api/article-stock/${recipeId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quantity: qty, type: action }),
          })

          if (!response.ok) {
            throw new Error("Erreur lors de la mise à jour du stock")
          }
        }

        toast({
          title: "Succès",
          description: `Stock ${action === "add" ? "ajouté" : action === "remove" ? "retiré" : "mis à jour"} avec succès`,
        })
      }

      // Mettre à jour le prix si on est dans l'onglet prix
      if (activeTab === "price") {
        const newPrice = Number.parseFloat(price)
        if (isNaN(newPrice) || newPrice < 0) {
          toast({
            title: "Erreur",
            description: "Veuillez entrer un prix valide",
            variant: "destructive",
          })
          setLoading(false)
          return
        }

        // Calculer le prix total (prix par portion × nombre de portions)
        const totalPrice = newPrice * servings

        const response = await fetch(`/api/recipes/${recipeId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ price: totalPrice }),
        })

        if (!response.ok) {
          throw new Error("Erreur lors de la mise à jour du prix")
        }

        toast({
          title: "Succès",
          description: `Prix mis à jour avec succès`,
        })
      }

      onStockUpdated()
      onClose()
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de mettre à jour",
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
          <DialogTitle>Gérer le stock</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          Gérez le stock et le prix de vente de cet article
        </DialogDescription>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "stock" | "price")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="stock" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Stock
              </TabsTrigger>
              <TabsTrigger value="price" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Prix
              </TabsTrigger>
            </TabsList>

            <TabsContent value="stock" className="space-y-4 mt-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <Label className="text-sm text-gray-600">Stock actuel</Label>
                <p className="text-2xl font-bold text-blue-600">{currentStock} pièces</p>
              </div>

          <div className="space-y-2">
            <Label htmlFor="action">Action</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={action === "add" ? "default" : "outline"}
                onClick={() => setAction("add")}
                className="flex-1"
              >
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
              <Button
                type="button"
                variant={action === "remove" ? "default" : "outline"}
                onClick={() => setAction("remove")}
                className="flex-1"
                disabled={currentStock === 0}
              >
                <Minus className="h-4 w-4 mr-1" />
                Retirer
              </Button>
              <Button
                type="button"
                variant={action === "set" ? "default" : "outline"}
                onClick={() => setAction("set")}
                className="flex-1"
              >
                Définir
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">
              Quantité {action === "add" ? "à ajouter" : action === "remove" ? "à retirer" : ""}
            </Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              required
            />
            {action === "remove" && (
              <p className="text-xs text-gray-500">
                Stock disponible: {currentStock} pièces
              </p>
            )}
            {action === "set" && (
              <p className="text-xs text-gray-500">
                Le stock sera défini à cette valeur exacte
              </p>
            )}
          </div>

          {action === "add" && quantity && (
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Nouveau stock: <span className="font-bold text-green-600">{currentStock + Number.parseInt(quantity || "0")}</span> pièces
              </p>
            </div>
          )}

          {action === "remove" && quantity && (
            <div className="p-3 bg-orange-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Nouveau stock: <span className="font-bold text-orange-600">
                  {Math.max(0, currentStock - Number.parseInt(quantity || "0"))}
                </span> pièces
              </p>
            </div>
          )}

            </TabsContent>

            <TabsContent value="price" className="space-y-4 mt-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <Label className="text-sm text-gray-600">Prix actuel</Label>
                <p className="text-2xl font-bold text-green-600">{currentPrice.toFixed(2)} DT</p>
                <p className="text-xs text-gray-500 mt-1">par portion ({servings} portions au total)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Nouveau prix par portion (DT)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  required
                />
                <p className="text-xs text-gray-500">
                  Prix total pour {servings} portions: <span className="font-medium">
                    {(Number.parseFloat(price || "0") * servings).toFixed(2)} DT
                  </span>
                </p>
              </div>

              {price && Number.parseFloat(price) !== currentPrice && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Nouveau prix: <span className="font-bold text-blue-600">
                      {Number.parseFloat(price || "0").toFixed(2)} DT
                    </span> par portion
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Total: {(Number.parseFloat(price || "0") * servings).toFixed(2)} DT pour {servings} portions
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {activeTab === "stock" 
                ? (action === "add" ? "Ajouter" : action === "remove" ? "Retirer" : "Définir")
                : "Mettre à jour le prix"
              }
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

