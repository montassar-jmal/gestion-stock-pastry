import { NextResponse } from "next/server"
import { query, execute } from "@/lib/db"

// Récupérer la présence d'un employé
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const employeeId = Number.parseInt(id)
    const { searchParams } = new URL(request.url)
    const month = searchParams.get("month") // Format: YYYY-MM
    const year = searchParams.get("year") // Format: YYYY

    let sql = "SELECT * FROM attendance WHERE employeeId = ?"
    const paramsArray: any[] = [employeeId]

    if (month) {
      sql += " AND DATE_FORMAT(workDate, '%Y-%m') = ?"
      paramsArray.push(month)
    } else if (year) {
      sql += " AND YEAR(workDate) = ?"
      paramsArray.push(year)
    }

    sql += " ORDER BY workDate DESC"

    const attendance = await query<
      Array<{
        id: number
        employeeId: number
        workDate: Date
        checkIn: string | null
        checkOut: string | null
        hoursWorked: number
        status: string
        notes: string | null
        createdAt: Date
        updatedAt: Date
      }>
    >(sql, paramsArray)

    return NextResponse.json(attendance)
  } catch (error: any) {
    console.error("Error fetching attendance:", error)
    return NextResponse.json(
      { error: "Failed to fetch attendance", details: error?.message },
      { status: 500 }
    )
  }
}

// Marquer la présence d'un employé
// NOTE: Cette fonction enregistre uniquement la présence (jour travaillé).
// Le salaire journalier est calculé automatiquement dans les statistiques basé sur les jours de présence.
// Les acomptes sont gérés séparément via l'API /api/employees/[id]/advances
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const employeeId = Number.parseInt(id)
    const body = await request.json()

    const workDate = body.workDate || new Date().toISOString().split("T")[0]
    const checkIn = body.checkIn || new Date().toTimeString().split(" ")[0].substring(0, 5)
    const status = body.status || "present"

    // Vérifier si une présence existe déjà pour cette date
    const existing = await query<
      Array<{ id: number }>
    >("SELECT id FROM attendance WHERE employeeId = ? AND workDate = ?", [employeeId, workDate])

    if (existing && existing.length > 0) {
      // Mettre à jour la présence existante
      await execute(
        `UPDATE attendance 
         SET checkIn = ?, checkOut = ?, status = ?, notes = ?, hoursWorked = ?
         WHERE id = ?`,
        [
          checkIn,
          body.checkOut || null,
          status,
          body.notes || null,
          body.hoursWorked || 0,
          existing[0].id,
        ]
      )

      const updated = await query<
        Array<{
          id: number
          employeeId: number
          workDate: Date
          checkIn: string | null
          checkOut: string | null
          hoursWorked: number
          status: string
          notes: string | null
        }>
      >("SELECT * FROM attendance WHERE id = ?", [existing[0].id])

      if (updated.length === 0) {
        throw new Error("Failed to retrieve updated attendance")
      }

      return NextResponse.json(updated[0])
    } else {
      // Créer une nouvelle présence
      const result = await execute(
        `INSERT INTO attendance (employeeId, workDate, checkIn, checkOut, status, hoursWorked, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          employeeId,
          workDate,
          checkIn,
          body.checkOut || null,
          status,
          body.hoursWorked || 0,
          body.notes || null,
        ]
      )

      // Récupérer l'ID inséré depuis le résultat
      let insertId: number | undefined
      if (result && typeof result === 'object') {
        insertId = (result as any).insertId || (result as any).insertid || (result as any)[0]?.insertId
      }

      // Si pas d'insertId, essayer de récupérer par employeeId et workDate
      if (!insertId) {
        const newAttendanceRows = await query<
          Array<{
            id: number
            employeeId: number
            workDate: Date
            checkIn: string | null
            checkOut: string | null
            hoursWorked: number
            status: string
            notes: string | null
          }>
        >("SELECT * FROM attendance WHERE employeeId = ? AND workDate = ? ORDER BY id DESC LIMIT 1", [employeeId, workDate])

        if (newAttendanceRows.length > 0) {
          return NextResponse.json(newAttendanceRows[0], { status: 201 })
        } else {
          throw new Error("Failed to create attendance: No insert ID and record not found")
        }
      }

      const newAttendanceRows = await query<
        Array<{
          id: number
          employeeId: number
          workDate: Date
          checkIn: string | null
          checkOut: string | null
          hoursWorked: number
          status: string
          notes: string | null
        }>
      >("SELECT * FROM attendance WHERE id = ?", [insertId])

      if (newAttendanceRows.length === 0) {
        throw new Error("Failed to retrieve created attendance")
      }

      return NextResponse.json(newAttendanceRows[0], { status: 201 })
    }
  } catch (error: any) {
    console.error("Error creating attendance:", error)
    console.error("Error details:", JSON.stringify(error, null, 2))
    return NextResponse.json(
      { error: "Failed to create attendance", details: error?.message || String(error) },
      { status: 500 }
    )
  }
}

