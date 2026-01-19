import { NextResponse } from "next/server"
import { query } from "@/lib/db"

// Récupérer les statistiques de présence pour tous les employés
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = searchParams.get("month") // Format: YYYY-MM
    const year = searchParams.get("year") // Format: YYYY

    // Déterminer le mois à utiliser
    const targetMonth = month || new Date().toISOString().slice(0, 7)
    
    const stats = await query<
      Array<{
        employeeId: number
        firstName: string
        lastName: string
        salary: number
        daysWorked: number
        totalAdvances: number
        dailySalary: number
      }>
    >(
      `SELECT 
        e.id AS employeeId,
        e.firstName,
        e.lastName,
        e.salary,
        COUNT(DISTINCT CASE WHEN a.status = 'present' AND DATE_FORMAT(a.workDate, '%Y-%m') = ? THEN a.workDate END) AS daysWorked,
        COALESCE(SUM(CASE WHEN adv.status = 'approved' AND DATE_FORMAT(adv.advanceDate, '%Y-%m') = ? THEN adv.amount ELSE 0 END), 0) AS totalAdvances,
        e.salary / 30.0 AS dailySalary
      FROM employees e
      LEFT JOIN attendance a ON a.employeeId = e.id
      LEFT JOIN advances adv ON adv.employeeId = e.id
      WHERE e.status = 'active'
      GROUP BY e.id, e.firstName, e.lastName, e.salary
      ORDER BY e.lastName, e.firstName`,
      [targetMonth, targetMonth]
    )

    // Traiter les résultats pour gérer les cas où il n'y a pas de présence
    const processedStats = stats.map((stat) => {
      const dailySalary = Number(stat.dailySalary) || 0
      const daysWorked = Number(stat.daysWorked) || 0
      const totalAdvances = Number(stat.totalAdvances) || 0
      const calculatedSalary = dailySalary * daysWorked
      const netSalary = calculatedSalary - totalAdvances

      return {
        ...stat,
        dailySalary,
        daysWorked,
        totalAdvances,
        calculatedSalary,
        netSalary, // Permettre les valeurs négatives pour montrer les dettes
      }
    })

    return NextResponse.json(processedStats)
  } catch (error: any) {
    console.error("Error fetching employee stats:", error)
    return NextResponse.json(
      { error: "Failed to fetch employee stats", details: error?.message },
      { status: 500 }
    )
  }
}

