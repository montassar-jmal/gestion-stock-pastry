import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { DataProvider } from "@/contexts/data-context"
import { AuthProvider } from "@/hooks/use-auth"
import { CartProvider } from "@/contexts/cart-context"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Madame Daoud - Gestion Pâtisserie",
  description: "Système de gestion pour pâtisserie professionnelle",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <AuthProvider>
          <DataProvider>
            <CartProvider>
              {children}
              <Toaster />
            </CartProvider>
          </DataProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
