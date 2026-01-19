"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, ShoppingCart, Home, Loader2 } from "lucide-react"
import Link from "next/link"

function OrderConfirmedContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const orderNumber = searchParams.get("orderNumber")

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50/20 flex items-center justify-center">
      <Card className="max-w-2xl w-full">
        <CardContent className="p-12 text-center">
          <div className="mb-6">
            <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Commande confirmée!
            </h1>
            <p className="text-gray-600">
              Merci pour votre commande. Nous vous contacterons bientôt pour confirmer les détails.
            </p>
          </div>

          {(orderId || orderNumber) && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Numéro de commande</p>
              <p className="text-2xl font-bold text-gray-900">#{orderNumber || orderId}</p>
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <Link href="/shop">
              <Button variant="outline" className="gap-2">
                <ShoppingCart className="h-4 w-4" />
                Continuer les achats
              </Button>
            </Link>
            <Link href="/">
              <Button className="gap-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white">
                <Home className="h-4 w-4" />
                Retour à l'accueil
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function OrderConfirmedPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      }
    >
      <OrderConfirmedContent />
    </Suspense>
  )
}

