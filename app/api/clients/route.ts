import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET() {
  try {
    const rows = await query<
      Array<{
        id: number
        name: string
        email: string | null
        phone: string | null
        address: string | null
        notes: string | null
        createdAt: Date
        updatedAt: Date
        ordersCount: number
      }>
    >(
      `SELECT c.*,
        (SELECT COUNT(*) FROM orders o WHERE o.clientId = c.id) AS ordersCount
       FROM clients c
       ORDER BY c.name ASC`
    )

    const clients = rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      address: row.address,
      notes: row.notes,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      _count: {
        orders: Number(row.ordersCount || 0),
      },
    }))

    return NextResponse.json(clients)
  } catch (error) {
    console.error("Error fetching clients:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const result = await execute(
      "INSERT INTO clients (name, email, phone, address, notes) VALUES (?, ?, ?, ?, ?)",
      [
        body.name || "Nouveau client",
        body.email || "",
        body.phone || "",
        body.address || "",
        body.notes || "",
      ]
    )

    const rows = await query<Array<Record<string, unknown>>>("SELECT * FROM clients WHERE id = ?", [
      result.insertId,
    ])
    const client = rows[0]
    return NextResponse.json(client, { status: 201 })
  } catch (error) {
    console.error("Error creating client:", error)
    return NextResponse.json({ error: "Failed to create client" }, { status: 500 })
  }
}
