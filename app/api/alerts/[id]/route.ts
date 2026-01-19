import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const alertId = Number.parseInt(id)

    await execute("UPDATE alerts SET isRead = ? WHERE id = ?", [body.isRead, alertId])
    const rows = await query<Array<Record<string, unknown>>>("SELECT * FROM alerts WHERE id = ?", [
      alertId,
    ])
    const alert = rows[0]

    return NextResponse.json(alert)
  } catch (error) {
    console.error("Error updating alert:", error)
    return NextResponse.json({ error: "Failed to update alert" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const alertId = Number.parseInt(id)
    await execute("DELETE FROM alerts WHERE id = ?", [alertId])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting alert:", error)
    return NextResponse.json({ error: "Failed to delete alert" }, { status: 500 })
  }
}
