"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Menu, X } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useCategories } from "@/contexts/data-context"
import Logo from "@/components/logo"

export default function NavigationHeader() {
  const { categories } = useCategories()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-stone-200/50 shadow-sm sticky top-0 z-50">
      {/* Bandeau Livraison Gratuite */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-500 text-white text-center py-2 text-sm">
        <p className="font-medium">
          🎉 Profitez de la livraison gratuite sur la Tunisie à partir de 100 DT d'achat
        </p>
      </div>

      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Logo href="/" size="md" />

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2">
                  <Menu className="h-4 w-4" />
                  Boutique en ligne
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {categories.length > 0 ? (
                  <>
                    {categories.slice(0, 8).map((category) => (
                      <DropdownMenuItem key={category.id} asChild>
                        <Link href={`/shop?category=${category.id}`} className="cursor-pointer">
                          {category.name}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    {categories.length > 8 && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/shop" className="cursor-pointer font-semibold">
                            Voir tous les produits
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                  </>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link href="/shop" className="cursor-pointer">
                      Tous les produits
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link href="/shop">
              <Button variant="ghost">Tous nos produits</Button>
            </Link>
            <Link href="/shop/cart">
              <Button variant="outline" className="gap-2">
                <ShoppingCart className="h-4 w-4" />
                Panier
              </Button>
            </Link>
            <Link href="/admin">
              <Button variant="ghost">Admin</Button>
            </Link>
          </nav>

          {/* Navigation Mobile */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-stone-200">
            <nav className="flex flex-col gap-2 mt-4">
              <Link href="/shop">
                <Button variant="ghost" className="w-full justify-start">
                  Tous nos produits
                </Button>
              </Link>
              {categories.slice(0, 6).map((category) => (
                <Link key={category.id} href={`/shop?category=${category.id}`}>
                  <Button variant="ghost" className="w-full justify-start">
                    {category.name}
                  </Button>
                </Link>
              ))}
              <Link href="/shop/cart">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Panier
                </Button>
              </Link>
              <Link href="/admin">
                <Button variant="ghost" className="w-full justify-start">
                  Admin
                </Button>
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

