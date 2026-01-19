import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET() {
  try {
    const rows = await query<
      Array<{
        id: number
        name: string
        contact: string | null
        email: string | null
        phone: string | null
        address: string | null
        createdAt: Date
        updatedAt: Date
        ingredientsCount: number
      }>
    >(
      `SELECT s.*,
        (SELECT COUNT(*) FROM ingredients i WHERE i.supplierId = s.id) AS ingredientsCount
       FROM suppliers s
       ORDER BY s.name ASC`
    )

    const suppliers = rows.map((row) => ({
      id: row.id,
      name: row.name,
      contact: row.contact,
      email: row.email,
      phone: row.phone,
      address: row.address,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      _count: {
        ingredients: Number(row.ingredientsCount || 0),
      },
    }))

    return NextResponse.json(suppliers)
  } catch (error) {
    console.error("Error fetching suppliers:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const result = await execute(
      "INSERT INTO suppliers (name, contact, email, phone, address) VALUES (?, ?, ?, ?, ?)",
      [body.name, body.contact || "", body.email || "", body.phone || "", body.address || ""]
    )

    const rows = await query<Array<Record<string, unknown>>>("SELECT * FROM suppliers WHERE id = ?", [
      result.insertId,
    ])
    const supplier = rows[0]
    return NextResponse.json(supplier, { status: 201 })
  } catch (error) {
    console.error("Error creating supplier:", error)
    return NextResponse.json({ error: "Failed to create supplier" }, { status: 500 })
  }
}
