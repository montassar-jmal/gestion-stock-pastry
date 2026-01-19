import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const clientId = Number.parseInt(id)

    const clientRows = await query<Array<Record<string, unknown>>>("SELECT * FROM clients WHERE id = ?", [
      clientId,
    ])
    const client = clientRows[0]

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    const orders = await query<Array<Record<string, unknown>>>(
      "SELECT * FROM orders WHERE clientId = ? ORDER BY orderDate DESC",
      [clientId]
    )

    return NextResponse.json({ ...client, orders })
  } catch (error) {
    console.error("Error fetching client:", error)
    return NextResponse.json({ error: "Failed to fetch client" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const clientId = Number.parseInt(id)

    await execute(
      "UPDATE clients SET name = ?, email = ?, phone = ?, address = ?, notes = ? WHERE id = ?",
      [body.name, body.email, body.phone, body.address, body.notes, clientId]
    )

    const rows = await query<Array<Record<string, unknown>>>("SELECT * FROM clients WHERE id = ?", [
      clientId,
    ])
    const client = rows[0]

    return NextResponse.json(client)
  } catch (error) {
    console.error("Error updating client:", error)
    return NextResponse.json({ error: "Failed to update client" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const clientId = Number.parseInt(id)
    await execute("DELETE FROM clients WHERE id = ?", [clientId])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting client:", error)
    return NextResponse.json({ error: "Failed to delete client" }, { status: 500 })
  }
}
