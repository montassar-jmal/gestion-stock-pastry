import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET() {
  try {
    const movements = await query<
      Array<{
        id: number
        ingredientId: number
        type: string
        quantity: number
        notes: string | null
        createdAt: Date
        ingredientName: string
        ingredientUnit: string
      }>
    >(
      `SELECT sm.*, i.name AS ingredientName, i.unit AS ingredientUnit
       FROM stock_movements sm
       JOIN ingredients i ON i.id = sm.ingredientId
       ORDER BY sm.createdAt DESC
       LIMIT 100`
    )

    const formattedMovements = movements.map((movement) => ({
      id: movement.id,
      ingredientId: movement.ingredientId,
      ingredientName: movement.ingredientName,
      type: movement.type,
      quantity: movement.quantity,
      unit: movement.ingredientUnit,
      notes: movement.notes,
      createdAt: movement.createdAt,
    }))

    return NextResponse.json(formattedMovements)
  } catch (error) {
    console.error("Error fetching stock movements:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const result = await execute(
      "INSERT INTO stock_movements (ingredientId, type, quantity, notes) VALUES (?, ?, ?, ?)",
      [body.ingredientId, body.type, body.quantity, body.notes || ""]
    )

    const rows = await query<
      Array<{
        id: number
        ingredientId: number
        type: string
        quantity: number
        notes: string | null
        createdAt: Date
        ingredientName: string
        ingredientUnit: string
      }>
    >(
      `SELECT sm.*, i.name AS ingredientName, i.unit AS ingredientUnit
       FROM stock_movements sm
       JOIN ingredients i ON i.id = sm.ingredientId
       WHERE sm.id = ?`,
      [result.insertId]
    )
    const movement = rows[0]

    return NextResponse.json(movement, { status: 201 })
  } catch (error) {
    console.error("Error creating stock movement:", error)
    return NextResponse.json({ error: "Failed to create stock movement" }, { status: 500 })
  }
}
