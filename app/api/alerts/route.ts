import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET() {
  try {
    const alerts = await query<Array<Record<string, unknown>>>(
      "SELECT * FROM alerts ORDER BY createdAt DESC LIMIT 50"
    )

    return NextResponse.json(alerts)
  } catch (error) {
    console.error("Error fetching alerts:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const result = await execute(
      "INSERT INTO alerts (type, severity, message, details, isRead) VALUES (?, ?, ?, ?, ?)",
      [body.type, body.severity || "medium", body.message, body.details || "", false]
    )

    const rows = await query<Array<Record<string, unknown>>>("SELECT * FROM alerts WHERE id = ?", [
      result.insertId,
    ])
    const alert = rows[0]

    return NextResponse.json(alert, { status: 201 })
  } catch (error) {
    console.error("Error creating alert:", error)
    return NextResponse.json({ error: "Failed to create alert" }, { status: 500 })
  }
}
