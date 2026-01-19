import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supplierId = Number.parseInt(id)

    const supplierRows = await query<Array<Record<string, unknown>>>("SELECT * FROM suppliers WHERE id = ?", [
      supplierId,
    ])
    const supplier = supplierRows[0]

    if (!supplier) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 })
    }

    const ingredients = await query<Array<Record<string, unknown>>>(
      "SELECT * FROM ingredients WHERE supplierId = ? ORDER BY name ASC",
      [supplierId]
    )

    return NextResponse.json({ ...supplier, ingredients })
  } catch (error) {
    console.error("Error fetching supplier:", error)
    return NextResponse.json({ error: "Failed to fetch supplier" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const supplierId = Number.parseInt(id)

    await execute(
      "UPDATE suppliers SET name = ?, contact = ?, email = ?, phone = ?, address = ? WHERE id = ?",
      [body.name, body.contact, body.email, body.phone, body.address, supplierId]
    )

    const rows = await query<Array<Record<string, unknown>>>("SELECT * FROM suppliers WHERE id = ?", [
      supplierId,
    ])
    const supplier = rows[0]

    return NextResponse.json(supplier)
  } catch (error) {
    console.error("Error updating supplier:", error)
    return NextResponse.json({ error: "Failed to update supplier" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supplierId = Number.parseInt(id)
    await execute("DELETE FROM suppliers WHERE id = ?", [supplierId])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting supplier:", error)
    return NextResponse.json({ error: "Failed to delete supplier" }, { status: 500 })
  }
}
