"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DollarSign, Calendar, TrendingUp, Minus } from "lucide-react"

interface EmployeeSalaryDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  employee: {
    id: number
    firstName: string
    lastName: string
    salary: number
  } | null
  stats: {
    daysWorked: number
    totalAdvances: number
    dailySalary: number
    calculatedSalary: number
    netSalary: number
  } | null
  selectedMonth: string
}

export default function EmployeeSalaryDetailsModal({
  isOpen,
  onClose,
  employee,
  stats,
  selectedMonth,
}: EmployeeSalaryDetailsModalProps) {
  if (!employee || !stats) return null

  const monthName = new Date(selectedMonth + "-01").toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  })

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-stone-900">
            Détails du salaire
          </DialogTitle>
          <DialogDescription className="text-lg text-stone-600 mt-2">
            <span className="font-semibold">{employee.firstName} {employee.lastName}</span> - {monthName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Informations de base */}
          <Card className="border-2 border-stone-200">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <p className="text-base font-semibold text-green-800 mb-2">Salaire mensuel</p>
                  <p className="text-3xl font-bold text-green-700">
                    {employee.salary.toFixed(2)} DT
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-base font-semibold text-blue-800 mb-2">Salaire journalier</p>
                  <p className="text-3xl font-bold text-blue-700">
                    {stats.dailySalary.toFixed(2)} DT
                  </p>
                  <p className="text-sm text-blue-600 mt-1 font-medium">par jour</p>
                  <p className="text-sm text-blue-600 mt-1 font-medium">(Salaire mensuel ÷ 30 jours)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Jours travaillés */}
          <Card className="border-2 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <Calendar className="h-6 w-6 text-blue-700" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-stone-600 mb-1">Jours travaillés</p>
                    <p className="text-4xl font-bold text-blue-700">
                      {stats.daysWorked} <span className="text-2xl">jours</span>
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-lg px-4 py-2 font-semibold border-2">
                  {monthName}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Calcul du salaire */}
          <Card className="bg-gradient-to-r from-amber-50 to-stone-50 border-amber-200">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold">Calcul du salaire</h3>
                </div>

                {/* Salaire calculé */}
                <div className="flex items-center justify-between p-5 bg-white rounded-lg border-2 border-blue-200 shadow-sm">
                  <div>
                    <p className="text-base font-semibold text-stone-700 mb-1">Salaire calculé</p>
                    <p className="text-sm font-medium text-stone-600">
                      {stats.daysWorked} jours × {stats.dailySalary.toFixed(2)} DT/jour
                    </p>
                  </div>
                  <p className="text-3xl font-bold text-blue-700">
                    {stats.calculatedSalary.toFixed(2)} DT
                  </p>
                </div>

                {/* Acomptes */}
                {stats.totalAdvances > 0 ? (
                  <div className="flex items-center justify-between p-5 bg-white rounded-lg border-2 border-orange-200 shadow-sm">
                    <div className="flex items-center gap-3">
                      <Minus className="h-5 w-5 text-orange-700" />
                      <div>
                        <p className="text-base font-semibold text-stone-700 mb-1">Acomptes</p>
                        <p className="text-sm font-medium text-stone-600">Total des acomptes du mois</p>
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-orange-700">
                      - {stats.totalAdvances.toFixed(2)} DT
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-5 bg-white rounded-lg border-2 border-stone-200 shadow-sm">
                    <div>
                      <p className="text-base font-semibold text-stone-700 mb-1">Acomptes</p>
                      <p className="text-sm font-medium text-stone-500">Aucun acompte pour ce mois</p>
                    </div>
                    <p className="text-2xl font-semibold text-stone-400">0.00 DT</p>
                  </div>
                )}

                {/* Ligne de séparation */}
                <div className="border-t-2 border-amber-300 my-2"></div>

                {/* Salaire net */}
                {stats.netSalary >= 0 ? (
                  <div className="flex items-center justify-between p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-400">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-200 rounded-lg">
                        <DollarSign className="h-6 w-6 text-green-800" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-gray-900 mb-1">Salaire net</p>
                        <p className="text-xs font-semibold text-gray-700">Montant à verser</p>
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-green-700">
                      {stats.netSalary.toFixed(2)} DT
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-5 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border-2 border-red-400">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-200 rounded-lg">
                        <DollarSign className="h-6 w-6 text-red-800" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-gray-900 mb-1">Salaire net</p>
                        <p className="text-xs font-semibold text-red-700">Dette (acomptes supérieurs aux gains)</p>
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-red-700">
                      {stats.netSalary.toFixed(2)} DT
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}

