"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Heart, Star, ArrowRight, Package, Clock, Users, Shield, Truck, Headphones, Award, Gift, Sparkles, Cake, Cookie, Coffee, UserPlus, Mail } from "lucide-react"
import { useRecipes, useCategories } from "@/contexts/data-context"
import Link from "next/link"
import NavigationHeader from "@/app/components/navigation-header"
import Logo from "@/components/logo"

export default function HomePage() {
  const { recipes } = useRecipes()
  const { categories } = useCategories()
  
  // Récupérer les produits populaires (actifs uniquement)
  const featuredProducts = recipes
    .filter((r) => r.status === "active")
    .slice(0, 6)
    .map((recipe) => ({
      ...recipe,
      pricePerServing: recipe.servings > 0 ? recipe.price / recipe.servings : recipe.price,
    }))

  // Compter les produits par catégorie
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    categories.forEach((cat) => {
      counts[cat.name] = recipes.filter((r) => r.categoryId === cat.id && r.status === "active").length
    })
    return counts
  }, [categories, recipes])

  // Témoignages clients
  const testimonials = [
    {
      name: "Sarah M.",
      comment: "La meilleure pâtisserie de Tunisie ! Des desserts exquis préparés avec amour.",
      rating: 5,
    },
    {
      name: "Ahmed B.",
      comment: "Un régal pour les papilles ! La qualité est exceptionnelle, je recommande vivement.",
      rating: 5,
    },
    {
      name: "Fatma K.",
      comment: "Des créations artisanales authentiques. Madame Daoud excelle dans son art !",
      rating: 5,
    },
  ]

  // Sections catégories visuelles
  const categorySections = [
    {
      title: "La meilleure pâtisserie",
      subtitle: "Découvrir nos pâtisseries",
      icon: Cake,
      href: "/shop",
      gradient: "from-amber-500 to-amber-600",
    },
    {
      title: "Original et savoureux",
      subtitle: "Notre épicerie fine",
      icon: Cookie,
      href: "/shop",
      gradient: "from-stone-500 to-stone-600",
    },
    {
      title: "Pour chaque occasion",
      subtitle: "Nos coffrets cadeaux",
      icon: Gift,
      href: "/shop",
      gradient: "from-amber-600 to-stone-600",
    },
    {
      title: "Un concentré de saveurs",
      subtitle: "Sirops & boissons",
      icon: Coffee,
      href: "/shop",
      gradient: "from-stone-500 to-amber-500",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50/20">
      <NavigationHeader />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-stone-900 mb-6">
            Bienvenue chez{" "}
            <span className="bg-gradient-to-r from-amber-800 to-amber-600 bg-clip-text text-transparent">
              Madame Daoud
            </span>
          </h2>
          <p className="text-xl text-stone-600 max-w-3xl mx-auto mb-8">
            Découvrez nos délicieuses créations artisanales préparées avec passion et des ingrédients de qualité supérieure
          </p>
          <Link href="/shop">
            <Button size="lg" className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white shadow-lg">
              Découvrir nos produits
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Sections Catégories Visuelles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {categorySections.map((section, index) => {
            const Icon = section.icon
            return (
              <Link key={index} href={section.href}>
                <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer border-2 border-stone-200 hover:border-amber-400">
                  <div className={`bg-gradient-to-br ${section.gradient} p-8 text-center text-white`}>
                    <Icon className="h-12 w-12 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-xl font-bold mb-2">{section.title}</h3>
                    <p className="text-sm opacity-90">{section.subtitle}</p>
                  </div>
                  <CardContent className="p-4 text-center">
                    <Button variant="ghost" className="w-full">
                      Découvrir
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>

        {/* Produits populaires / Best Sellers */}
        {featuredProducts.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Sparkles className="h-8 w-8 text-amber-600" />
                <h3 className="text-3xl font-bold text-stone-900">Nos Spécialités</h3>
              </div>
              <Link href="/shop">
                <Button variant="ghost" className="gap-2">
                  Voir tout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer"
                >
                  <Link href={`/shop/product/${product.id}`}>
                    <div className="relative w-full h-64 bg-gradient-to-br from-amber-100 to-stone-100 overflow-hidden">
                      {product.imageUrl && product.imageUrl.startsWith("http") ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400">
                          <Package className="h-16 w-16 mb-2" />
                          <span className="text-sm">Aucune image</span>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-lg mb-2 line-clamp-1">{product.name}</h4>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {product.description || "Délicieuse création artisanale"}
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500">Prix</p>
                          <p className="text-xl font-bold text-green-600">
                            {product.pricePerServing.toFixed(2)} DT
                          </p>
                        </div>
                        <Button className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white">
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Voir
                        </Button>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Section Nos Catégories */}
        {categories.length > 0 && (
          <div className="mb-16">
            <h3 className="text-3xl font-bold text-stone-900 mb-8 text-center">Nos catégories de produits</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories
                .filter((cat) => categoryCounts[cat.name] > 0)
                .map((category) => (
                  <Link key={category.id} href={`/shop?category=${category.id}`}>
                    <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer border-stone-200 hover:border-amber-400">
                      <CardContent className="p-4 text-center">
                        <p className="font-semibold text-stone-800 mb-1">{category.name}</p>
                        <p className="text-sm text-stone-600">{categoryCounts[category.name]} produits</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
            </div>
          </div>
        )}

        {/* Section Témoignages */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-stone-900 mb-8 text-center">
            Ce que vous pensez de Madame Daoud
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-stone-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-stone-700 mb-4 italic">"{testimonial.comment}"</p>
                  <p className="font-semibold text-stone-800">— {testimonial.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Section Avantages */}
        <div className="mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center border-stone-200">
              <CardContent className="p-6">
                <Shield className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                <h4 className="font-semibold text-stone-800 mb-2">Paiement sécurisé</h4>
                <p className="text-sm text-stone-600">Paiement par carte bancaire ou à la livraison</p>
              </CardContent>
            </Card>
            <Card className="text-center border-stone-200">
              <CardContent className="p-6">
                <Truck className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                <h4 className="font-semibold text-stone-800 mb-2">Livraison à domicile</h4>
                <p className="text-sm text-stone-600">Livraison dans toute la Tunisie entre 24h et 72h</p>
              </CardContent>
            </Card>
            <Card className="text-center border-stone-200">
              <CardContent className="p-6">
                <Headphones className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                <h4 className="font-semibold text-stone-800 mb-2">Service client</h4>
                <p className="text-sm text-stone-600">Service client toujours disponible</p>
              </CardContent>
            </Card>
            <Card className="text-center border-stone-200">
              <CardContent className="p-6">
                <Award className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                <h4 className="font-semibold text-stone-800 mb-2">Qualité certifiée</h4>
                <p className="text-sm text-stone-600">Produits artisanaux de qualité supérieure</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Section Programme de Fidélité */}
        <section className="bg-gradient-to-r from-amber-600 to-amber-500 rounded-2xl p-8 mb-16 text-white">
          <div className="max-w-4xl mx-auto text-center">
            <UserPlus className="h-16 w-16 mx-auto mb-4 text-white" />
            <h3 className="text-3xl font-bold mb-4">Rejoindre Madame Daoud Family</h3>
            <p className="text-lg mb-6 opacity-95">
              Inscrivez-vous maintenant et rejoignez notre programme de fidélité afin de bénéficier de nombreux avantages et de nos promotions exclusives.
            </p>
            <Button size="lg" variant="secondary" className="bg-white text-amber-600 hover:bg-stone-50">
              <Mail className="h-5 w-5 mr-2" />
              S'inscrire maintenant
            </Button>
          </div>
        </section>

        {/* Section À propos */}
        <section className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 mb-16">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-3xl font-bold text-stone-900 mb-4">À propos de nous</h3>
            <p className="text-lg text-stone-600 leading-relaxed">
              La Maison Daoud est la signature d'une gastronomie fine et la quintessence d'un héritage transmis. 
              Pâtisserie artisanale fondée en 1996, nous sommes cette tradition fière et fidèle, à la richesse subtile et intemporelle.
              Chaque produit est préparé avec soin en utilisant uniquement les meilleurs ingrédients.
              Notre engagement envers la qualité et le goût authentique fait de nous votre choix de confiance.
            </p>
          </div>
        </section>
      </section>

      {/* Footer Amélioré - Inspiré de Masmoudi */}
      <footer className="bg-white/95 backdrop-blur-md border-t border-stone-200/50 mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* À propos */}
            <div>
              <div className="mb-4">
                <Logo size="sm" showText={false} href={undefined} />
              </div>
              <p className="text-sm text-stone-600 mb-4 leading-relaxed">
                La Maison Daoud est la signature d'une gastronomie fine et la quintessence d'un héritage transmis.
                Pâtisserie artisanale fondée en 1996, nous sommes cette tradition fière et fidèle, à la richesse subtile et intemporelle.
              </p>
              <p className="text-xs text-stone-500 italic">
                Élue marque de l'année 2023 en Tunisie
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h4 className="font-bold text-stone-900 mb-4">Navigation</h4>
              <ul className="space-y-2 text-sm text-stone-600">
                <li>
                  <Link href="/shop" className="hover:text-amber-600 transition-colors">
                    Boutique en ligne
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="hover:text-amber-600 transition-colors">
                    Nos produits
                  </Link>
                </li>
                <li>
                  <Link href="/" className="hover:text-amber-600 transition-colors">
                    La Maison Daoud
                  </Link>
                </li>
                <li>
                  <Link href="/" className="hover:text-amber-600 transition-colors">
                    Notre concept
                  </Link>
                </li>
                <li>
                  <Link href="/" className="hover:text-amber-600 transition-colors">
                    Contactez-nous
                  </Link>
                </li>
              </ul>
            </div>

            {/* Nos produits */}
            <div>
              <h4 className="font-bold text-stone-900 mb-4">Nos produits</h4>
              <ul className="space-y-2 text-sm text-stone-600">
                {categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/shop?category=${category.id}`}
                      className="hover:text-amber-600 transition-colors"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
                {categories.length === 0 && (
                  <>
                    <li>
                      <Link href="/shop" className="hover:text-amber-600 transition-colors">
                        Pâtisserie
                      </Link>
                    </li>
                    <li>
                      <Link href="/shop" className="hover:text-amber-600 transition-colors">
                        Coffrets cadeaux
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Mentions légales */}
            <div>
              <h4 className="font-bold text-stone-900 mb-4">Mentions légales</h4>
              <ul className="space-y-2 text-sm text-stone-600">
                <li>
                  <Link href="/" className="hover:text-amber-600 transition-colors">
                    Conditions générales de vente
                  </Link>
                </li>
                <li>
                  <Link href="/" className="hover:text-amber-600 transition-colors">
                    Mentions légales
                  </Link>
                </li>
                <li>
                  <Link href="/" className="hover:text-amber-600 transition-colors">
                    Politique de confidentialité
                  </Link>
                </li>
              </ul>
              <div className="mt-6">
                <h4 className="font-bold text-stone-900 mb-4">Mon compte</h4>
                <ul className="space-y-2 text-sm text-stone-600">
                  <li>
                    <Link href="/" className="hover:text-amber-600 transition-colors">
                      Mes commandes
                    </Link>
                  </li>
                  <li>
                    <Link href="/" className="hover:text-amber-600 transition-colors">
                      Mes informations
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-200 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-stone-600 text-sm">
                Copyright 2024 Madame Daoud
              </p>
              <p className="text-stone-500 text-sm">
                Pâtisserie Artisanale Tunisie - Élue marque de l'année 2023 en Tunisie
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
