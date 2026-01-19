"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCart } from "@/contexts/cart-context"
import { ShoppingCart, ArrowLeft, CreditCard, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import Logo from "@/components/logo"

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Créer le client d'abord
      const clientResponse = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email || undefined,
          phone: formData.phone || undefined,
          address: formData.address || undefined,
          notes: formData.notes || undefined,
        }),
      })

      if (!clientResponse.ok) {
        throw new Error("Erreur lors de la création du client")
      }

      const client = await clientResponse.json()

      // Calculer le coût de livraison (gratuite si total >= 100 DT)
      const deliveryCost = total >= 100 ? 0 : 10
      const finalTotal = total + deliveryCost

      // Créer la commande
      const orderItems = items.map((item) => ({
        recipeId: item.recipeId,
        quantity: item.quantity,
        unitPrice: item.price,
      }))

      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: client.id,
          items: orderItems,
          notes: formData.notes || undefined,
          totalAmount: finalTotal, // Inclure le coût de livraison dans le total
        }),
      })

      if (!orderResponse.ok) {
        throw new Error("Erreur lors de la création de la commande")
      }

      const order = await orderResponse.json()

      toast({
        title: "Commande confirmée!",
        description: `Votre commande #${order.orderNumber || order.id} a été enregistrée avec succès`,
      })

      clearCart()
      router.push(`/shop/order-confirmed?orderId=${order.id}&orderNumber=${encodeURIComponent(order.orderNumber || order.id)}`)
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de finaliser la commande",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    router.push("/shop/cart")
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50/20">
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200/50 shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Logo href="/shop" size="md" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Link href="/shop/cart">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour au panier
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulaire */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Informations de livraison</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom complet *</Label>
                      <Input
                        id="name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Votre nom"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Téléphone *</Label>
                      <Input
                        id="phone"
                        required
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="71234567"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="votre@email.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Adresse de livraison</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Votre adresse complète"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes supplémentaires</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Instructions spéciales, allergies, etc."
                      rows={3}
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white"
                    size="lg"
                    disabled={loading}
                  >
                    <CreditCard className="h-5 w-5 mr-2" />
                    {loading ? "Traitement..." : `Confirmer la commande - ${(total + (total >= 100 ? 0 : 10)).toFixed(2)} DT`}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Résumé */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Résumé</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.recipeId} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <span>{(item.price * item.quantity).toFixed(2)} DT</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Sous-total</span>
                    <span className="font-medium">{total.toFixed(2)} DT</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Livraison</span>
                    <span className="font-medium">
                      {total >= 100 ? (
                        <span className="text-green-600">Gratuite</span>
                      ) : (
                        <span>10.00 DT</span>
                      )}
                    </span>
                  </div>
                  {total < 100 && (
                    <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                      Ajoutez {(100 - total).toFixed(2)} DT pour la livraison gratuite
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total</span>
                    <span className="text-green-600">{(total + (total >= 100 ? 0 : 10)).toFixed(2)} DT</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

