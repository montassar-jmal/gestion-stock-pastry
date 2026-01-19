"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Users, 
  Plus, 
  Search, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  DollarSign,
  TrendingUp,
  Edit,
  Trash2
} from "lucide-react"
import AddEmployeeModal from "./modals/add-employee-modal"
import AddAdvanceModal from "./modals/add-advance-modal"
import EmployeeSalaryDetailsModal from "./modals/employee-salary-details-modal"
import { useToast } from "@/hooks/use-toast"

interface Employee {
  id: number
  firstName: string
  lastName: string
  phone: string | null
  salary: number
  hireDate: string
  status: string
  notes: string | null
}

interface EmployeeStats {
  employeeId: number
  firstName: string
  lastName: string
  salary: number
  daysWorked: number
  totalAdvances: number
  dailySalary: number
  calculatedSalary: number
  netSalary: number
}

export default function EmployeesManager() {
  const { toast } = useToast()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [stats, setStats] = useState<EmployeeStats[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [selectedEmployeeForAdvance, setSelectedEmployeeForAdvance] = useState<{id: number, name: string} | null>(null)
  const [selectedEmployeeForDetails, setSelectedEmployeeForDetails] = useState<{id: number, firstName: string, lastName: string, salary: number} | null>(null)

  useEffect(() => {
    fetchEmployees()
    fetchStats()
  }, [selectedMonth])

  const fetchEmployees = async () => {
    try {
      const response = await fetch("/api/employees")
      if (response.ok) {
        const data = await response.json()
        // Convertir les valeurs numériques en nombres
        const normalizedData = data.map((emp: any) => ({
          ...emp,
          salary: Number(emp.salary) || 0,
        }))
        setEmployees(normalizedData)
      }
    } catch (error) {
      console.error("Error fetching employees:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/employees/stats?month=${selectedMonth}`)
      if (response.ok) {
        const data = await response.json()
        // Convertir les valeurs numériques en nombres - utiliser les valeurs calculées par l'API
        const normalizedData = data.map((stat: any) => {
          // Utiliser les valeurs déjà calculées par l'API (calculatedSalary et netSalary)
          // ou les recalculer si elles ne sont pas présentes
          const dailySalary = Number(stat.dailySalary) || 0
          const daysWorked = Number(stat.daysWorked) || 0
          const totalAdvances = Number(stat.totalAdvances) || 0
          const calculatedSalary = Number(stat.calculatedSalary) || (dailySalary * daysWorked)
          // Utiliser le netSalary de l'API (qui permet les valeurs négatives) ou le recalculer
          const netSalary = stat.netSalary !== undefined 
            ? Number(stat.netSalary) 
            : (calculatedSalary - totalAdvances)

          return {
            ...stat,
            salary: Number(stat.salary) || 0,
            daysWorked,
            totalAdvances,
            dailySalary,
            calculatedSalary,
            netSalary, // Permettre les valeurs négatives pour montrer les dettes
          }
        })
        setStats(normalizedData)
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  const handleMarkAttendance = async (employeeId: number) => {
    try {
      const today = new Date().toISOString().split("T")[0]
      
      // Vérifier si la présence a déjà été marquée aujourd'hui
      const checkResponse = await fetch(`/api/employees/${employeeId}/attendance?month=${today.slice(0, 7)}`)
      if (checkResponse.ok) {
        const existingAttendance = await checkResponse.json()
        const alreadyMarked = existingAttendance.some((att: any) => {
          const attDate = new Date(att.workDate).toISOString().split("T")[0]
          return attDate === today && att.status === "present"
        })

        if (alreadyMarked) {
          toast({
            title: "Déjà marqué",
            description: "La présence a déjà été marquée pour aujourd'hui",
            variant: "default",
          })
          return
        }
      }

      const response = await fetch(`/api/employees/${employeeId}/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workDate: today,
          status: "present",
        }),
      })

      if (response.ok) {
        toast({
          title: "Présence marquée",
          description: "La présence a été enregistrée. Le salaire journalier sera calculé dans les statistiques.",
        })
        // Attendre un peu pour s'assurer que les données sont bien enregistrées
        setTimeout(() => {
          fetchStats()
          fetchEmployees() // Rafraîchir aussi la liste des employés
        }, 300)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Erreur lors de l'enregistrement")
      }
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de marquer la présence",
        variant: "destructive",
      })
    }
  }

  const filteredEmployees = employees.filter((emp) => {
    const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase()
    return fullName.includes(searchTerm.toLowerCase())
  })

  const getEmployeeStats = (employeeId: number) => {
    return stats.find((s) => s.employeeId === employeeId)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-600 text-white font-semibold px-3 py-1 border-2 border-green-700">Actif</Badge>
      case "inactive":
        return <Badge className="bg-red-600 text-white font-semibold px-3 py-1 border-2 border-red-700">Inactif</Badge>
      case "on_leave":
        return <Badge className="bg-yellow-500 text-yellow-900 font-semibold px-3 py-1 border-2 border-yellow-600">En congé</Badge>
      default:
        return <Badge className="bg-gray-600 text-white font-semibold px-3 py-1">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Employés</h2>
          <p className="text-gray-600">Gérez vos employés, leur présence et leurs acomptes</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white">
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un employé
        </Button>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher un employé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-full md:w-48">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => {
                  const date = new Date()
                  date.setMonth(date.getMonth() - i)
                  const monthValue = date.toISOString().slice(0, 7)
                  const monthName = date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
                  return (
                    <SelectItem key={monthValue} value={monthValue}>
                      {monthName.charAt(0).toUpperCase() + monthName.slice(1)}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des employés */}
      <div className="grid gap-4">
        {filteredEmployees.map((employee) => {
          const employeeStats = getEmployeeStats(employee.id)
          const today = new Date().toISOString().split("T")[0]
          
          return (
            <Card key={employee.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {employee.firstName} {employee.lastName}
                      </h3>
                      {getStatusBadge(employee.status)}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <p className="text-sm font-semibold text-gray-700 mb-1">Téléphone</p>
                        <p className="text-base font-bold text-gray-900">{employee.phone || "Non renseigné"}</p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4 border-2 border-green-300">
                        <p className="text-sm font-semibold text-green-800 mb-1">Salaire mensuel</p>
                        <p className="text-xl font-bold text-green-700">{(Number(employee.salary) || 0).toFixed(2)} DT</p>
                        {employeeStats && (
                          <p className="text-xs font-semibold text-green-600 mt-1">
                            {(Number(employeeStats.dailySalary) || 0).toFixed(2)} DT/jour
                          </p>
                        )}
                      </div>
                      <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-300">
                        <p className="text-sm font-semibold text-blue-800 mb-1">Jours travaillés ({selectedMonth.slice(5, 7)}/{selectedMonth.slice(0, 4)})</p>
                        <p className="text-xl font-bold text-blue-700">
                          {employeeStats?.daysWorked || 0} jours
                        </p>
                      </div>
                      <div className="bg-orange-50 rounded-lg p-4 border-2 border-orange-300">
                        <p className="text-sm font-semibold text-orange-800 mb-1">Total acomptes</p>
                        <p className="text-xl font-bold text-orange-700">
                          {(Number(employeeStats?.totalAdvances) || 0).toFixed(2)} DT
                        </p>
                      </div>
                    </div>
                    {employeeStats && (
                      <div className={`mt-4 p-4 rounded-lg border-2 ${
                        (Number(employeeStats.netSalary) || 0) >= 0
                          ? "bg-gradient-to-r from-amber-50 to-stone-50 border-amber-300"
                          : "bg-gradient-to-r from-red-50 to-orange-50 border-red-300"
                      }`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-gray-800 mb-1">Salaire net du mois</p>
                            <p className="text-xs font-medium text-gray-700">
                              {employeeStats.daysWorked} jours × {(Number(employeeStats.dailySalary) || 0).toFixed(2)} DT/jour
                              {employeeStats.totalAdvances > 0 && ` - ${(Number(employeeStats.totalAdvances) || 0).toFixed(2)} DT (acomptes)`}
                            </p>
                          </div>
                          <p className={`text-2xl font-bold ${
                            (Number(employeeStats.netSalary) || 0) >= 0
                              ? "text-green-700"
                              : "text-red-700"
                          }`}>
                            {(Number(employeeStats.netSalary) || 0).toFixed(2)} DT
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 ml-4">
                    <Button
                      size="sm"
                      onClick={() => handleMarkAttendance(employee.id)}
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Présence
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedEmployeeForAdvance({
                        id: employee.id,
                        name: `${employee.firstName} ${employee.lastName}`
                      })}
                      className="border-gray-300 hover:bg-gray-50 font-semibold"
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Acompte
                    </Button>
                    {employeeStats && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedEmployeeForDetails({
                          id: employee.id,
                          firstName: employee.firstName,
                          lastName: employee.lastName,
                          salary: Number(employee.salary) || 0
                        })}
                        className="bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900 font-semibold"
                      >
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Voir
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredEmployees.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Aucun employé trouvé</p>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <AddEmployeeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onEmployeeAdded={() => {
          fetchEmployees()
          fetchStats()
        }}
      />

      {selectedEmployeeForAdvance && (
        <AddAdvanceModal
          isOpen={!!selectedEmployeeForAdvance}
          onClose={() => setSelectedEmployeeForAdvance(null)}
          employeeId={selectedEmployeeForAdvance.id}
          employeeName={selectedEmployeeForAdvance.name}
          onAdvanceAdded={() => {
            // Attendre un peu pour s'assurer que les données sont bien enregistrées
            setTimeout(() => {
              fetchStats()
            }, 300)
            setSelectedEmployeeForAdvance(null)
          }}
        />
      )}
      {selectedEmployeeForDetails && (
        <EmployeeSalaryDetailsModal
          isOpen={!!selectedEmployeeForDetails}
          onClose={() => setSelectedEmployeeForDetails(null)}
          employee={selectedEmployeeForDetails}
          stats={getEmployeeStats(selectedEmployeeForDetails.id) || null}
          selectedMonth={selectedMonth}
        />
      )}
    </div>
  )
}

