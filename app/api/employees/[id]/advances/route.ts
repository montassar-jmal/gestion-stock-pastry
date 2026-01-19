import { NextResponse } from "next/server"
import { query, execute } from "@/lib/db"

// Récupérer les acomptes d'un employé
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const employeeId = Number.parseInt(id)

    const advances = await query<
      Array<{
        id: number
        employeeId: number
        amount: number
        advanceDate: Date
        reason: string | null
        status: string
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM advances WHERE employeeId = ? ORDER BY advanceDate DESC", [employeeId])

    return NextResponse.json(advances)
  } catch (error: any) {
    console.error("Error fetching advances:", error)
    return NextResponse.json(
      { error: "Failed to fetch advances", details: error?.message },
      { status: 500 }
    )
  }
}

// Ajouter un acompte
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const employeeId = Number.parseInt(id)
    const body = await request.json()

    // Validation
    const amount = Number(body.amount) || 0
    if (amount <= 0) {
      return NextResponse.json(
        { error: "Le montant doit être supérieur à 0" },
        { status: 400 }
      )
    }

    // Vérifier que l'employé existe
    const employeeRows = await query<Array<{ id: number }>>(
      "SELECT id FROM employees WHERE id = ?",
      [employeeId]
    )
    if (employeeRows.length === 0) {
      return NextResponse.json(
        { error: "Employé non trouvé" },
        { status: 404 }
      )
    }

    const advanceDate = body.advanceDate || new Date().toISOString().split("T")[0]
    const reason = body.reason || null
    const status = body.status || "approved"

    const result = await execute(
      `INSERT INTO advances (employeeId, amount, advanceDate, reason, status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        employeeId,
        amount,
        advanceDate,
        reason,
        status,
      ]
    )

    // Récupérer l'ID inséré
    let insertId: number | undefined
    if (result && typeof result === 'object') {
      insertId = (result as any).insertId || (result as any).insertid
    }

    // Si pas d'insertId, essayer de récupérer par employeeId et advanceDate
    if (!insertId) {
      const newAdvanceRows = await query<
        Array<{
          id: number
          employeeId: number
          amount: number
          advanceDate: Date
          reason: string | null
          status: string
          createdAt: Date
          updatedAt: Date
        }>
      >("SELECT * FROM advances WHERE employeeId = ? AND advanceDate = ? ORDER BY id DESC LIMIT 1", [employeeId, advanceDate])

      if (newAdvanceRows.length > 0) {
        return NextResponse.json(newAdvanceRows[0], { status: 201 })
      } else {
        throw new Error("Failed to create advance: No insert ID and record not found")
      }
    }

    const newAdvanceRows = await query<
      Array<{
        id: number
        employeeId: number
        amount: number
        advanceDate: Date
        reason: string | null
        status: string
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM advances WHERE id = ?", [insertId])

    if (newAdvanceRows.length === 0) {
      throw new Error("Failed to retrieve created advance")
    }

    return NextResponse.json(newAdvanceRows[0], { status: 201 })
  } catch (error: any) {
    console.error("Error creating advance:", error)
    return NextResponse.json(
      { error: "Failed to create advance", details: error?.message || String(error) },
      { status: 500 }
    )
  }
}

