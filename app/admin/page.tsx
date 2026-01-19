"use client"

import { useState } from "react"
import { Package, ShoppingCart, BookOpen, BarChart3, Folder, Box, Users } from "lucide-react"
import Logo from "@/components/logo"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import StatsCards from "../components/stats-cards"
import { AlertsPanel } from "../components/alerts-panel"
import StockOverview from "../components/stock-overview"
import ArticlesStock from "../components/articles-stock"
import RecipeManager from "../components/recipe-manager"
import OrderTracking from "../components/order-tracking"
import QuickActions from "../components/quick-actions"
import RecentActivity from "../components/recent-activity"
import CategoriesManager from "../components/categories-manager"
import EmployeesManager from "../components/employees-manager"
import { Notifications } from "@/components/notifications"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { UserMenu } from "@/components/auth/user-menu"
import { useAuth } from "@/hooks/use-auth"
import CostCalculatorModal from "../components/modals/cost-calculator-modal"
import AddClientModal from "../components/modals/add-client-modal"
import ManageClientsModal from "../components/modals/manage-clients-modal"

function DashboardContent() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [isCostCalculatorOpen, setIsCostCalculatorOpen] = useState(false)
  const [isAddClientOpen, setIsAddClientOpen] = useState(false)
  const [isManageClientsOpen, setIsManageClientsOpen] = useState(false)
  const { user } = useAuth()
  
  // Déterminer si l'utilisateur est un ouvrier (employee)
  const isEmployee = user?.role === "employee"

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50/20">
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200/50 shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Logo href="/admin" size="md" />
            <div className="flex items-center gap-3">
              <Notifications />
              <UserMenu />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-stone-900 mb-2">Tableau de bord</h2>
              <p className="text-stone-600">Vue d'ensemble de votre activité</p>
            </div>
          </div>
          
          <TabsList className={`grid w-full ${isEmployee ? 'grid-cols-2' : 'grid-cols-7'} lg:w-auto bg-white/60 backdrop-blur-sm border border-stone-200/50 shadow-sm`}>
            <TabsTrigger value="dashboard" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-white transition-all">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Tableau de bord</span>
            </TabsTrigger>
            {!isEmployee && (
              <>
            <TabsTrigger value="stock" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-white transition-all">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Stock Ingrédients</span>
            </TabsTrigger>
            <TabsTrigger value="articles" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-white transition-all">
              <Box className="h-4 w-4" />
              <span className="hidden sm:inline">Stock Articles</span>
            </TabsTrigger>
            <TabsTrigger value="recipes" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-white transition-all">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Recettes</span>
            </TabsTrigger>
              </>
            )}
            <TabsTrigger value="orders" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-white transition-all">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Commandes</span>
            </TabsTrigger>
            {!isEmployee && (
            <TabsTrigger value="categories" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-white transition-all">
              <Folder className="h-4 w-4" />
              <span className="hidden sm:inline">Catégories</span>
            </TabsTrigger>
            )}
            <TabsTrigger value="employees" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-white transition-all">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Employés</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-8 animate-in fade-in-50 duration-300">
            <StatsCards />

            <div className="grid gap-6 lg:grid-cols-2">
              <AlertsPanel />
              {!isEmployee && (
                <Card className="border-gray-200/50 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-pink-50 to-orange-50 border-b border-gray-200/50">
                    <CardTitle className="text-xl font-bold text-gray-900">Actions Rapides</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <QuickActions 
                      onNewOrder={() => setActiveTab("orders")}
                      onAddStock={() => setActiveTab("articles")}
                      onAddIngredient={() => setActiveTab("stock")}
                      onAddRecipe={() => setActiveTab("recipes")}
                      onManageCategories={() => setActiveTab("categories")}
                      onCostCalculator={() => setIsCostCalculatorOpen(true)}
                      onAddClient={() => setIsAddClientOpen(true)}
                      onManageClients={() => setIsManageClientsOpen(true)}
                    />
                  </CardContent>
                </Card>
              )}
            </div>

            <RecentActivity />
          </TabsContent>

          {!isEmployee && (
            <>
          <TabsContent value="stock">
            <StockOverview />
          </TabsContent>

          <TabsContent value="articles">
            <ArticlesStock />
          </TabsContent>

          <TabsContent value="recipes">
            <RecipeManager />
          </TabsContent>
            </>
          )}

          <TabsContent value="orders">
            <OrderTracking />
          </TabsContent>

          {!isEmployee && (
          <TabsContent value="categories">
              <CategoriesManager />
          </TabsContent>
          )}

          <TabsContent value="employees">
            <EmployeesManager />
          </TabsContent>
        </Tabs>

        {/* Modals */}
        <CostCalculatorModal 
          isOpen={isCostCalculatorOpen} 
          onClose={() => setIsCostCalculatorOpen(false)} 
        />
        <AddClientModal 
          isOpen={isAddClientOpen} 
          onClose={() => setIsAddClientOpen(false)} 
        />
        <ManageClientsModal 
          isOpen={isManageClientsOpen} 
          onClose={() => setIsManageClientsOpen(false)} 
        />
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
