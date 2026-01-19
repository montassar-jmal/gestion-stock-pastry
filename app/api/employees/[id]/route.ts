import { NextResponse } from "next/server"
import { query, execute } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const employeeId = Number.parseInt(id)

    const [employee] = await query<
      Array<{
        id: number
        firstName: string
        lastName: string
        phone: string | null
        salary: number
        hireDate: Date
        status: string
        notes: string | null
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM employees WHERE id = ?", [employeeId])

    if (!employee || employee.length === 0) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 })
    }

    return NextResponse.json(employee[0])
  } catch (error: any) {
    console.error("Error fetching employee:", error)
    return NextResponse.json(
      { error: "Failed to fetch employee", details: error?.message },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const employeeId = Number.parseInt(id)
    const body = await request.json()

    await execute(
      `UPDATE employees 
       SET firstName = ?, lastName = ?, phone = ?, salary = ?, hireDate = ?, status = ?, notes = ?
       WHERE id = ?`,
      [
        body.firstName || "",
        body.lastName || "",
        body.phone || null,
        Number(body.salary) || 0,
        body.hireDate || new Date().toISOString().split("T")[0],
        body.status || "active",
        body.notes || null,
        employeeId,
      ]
    )

    const [updatedEmployee] = await query<
      Array<{
        id: number
        firstName: string
        lastName: string
        phone: string | null
        salary: number
        hireDate: Date
        status: string
        notes: string | null
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM employees WHERE id = ?", [employeeId])

    return NextResponse.json(updatedEmployee[0])
  } catch (error: any) {
    console.error("Error updating employee:", error)
    return NextResponse.json(
      { error: "Failed to update employee", details: error?.message },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const employeeId = Number.parseInt(id)

    await execute("DELETE FROM employees WHERE id = ?", [employeeId])

    return NextResponse.json({ success: true, message: "Employee deleted successfully" })
  } catch (error: any) {
    console.error("Error deleting employee:", error)
    return NextResponse.json(
      { error: "Failed to delete employee", details: error?.message },
      { status: 500 }
    )
  }
}

