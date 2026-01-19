import { NextResponse } from "next/server"
import { query, execute } from "@/lib/db"

export async function GET() {
  try {
    const employees = await query<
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
    >("SELECT * FROM employees ORDER BY lastName, firstName")

    return NextResponse.json(employees)
  } catch (error: any) {
    console.error("Error fetching employees:", error)
    return NextResponse.json(
      { error: "Failed to fetch employees", details: error?.message },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const result = await execute(
      `INSERT INTO employees (firstName, lastName, phone, salary, hireDate, status, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        body.firstName || "",
        body.lastName || "",
        body.phone || null,
        Number(body.salary) || 0,
        body.hireDate || new Date().toISOString().split("T")[0],
        body.status || "active",
        body.notes || null,
      ]
    )

    const insertId = (result as any).insertId
    if (!insertId) {
      throw new Error("Failed to get insert ID")
    }

    const newEmployeeRows = await query<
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
    >("SELECT * FROM employees WHERE id = ?", [insertId])

    if (newEmployeeRows.length === 0) {
      throw new Error("Failed to retrieve created employee")
    }

    return NextResponse.json(newEmployeeRows[0], { status: 201 })
  } catch (error: any) {
    console.error("Error creating employee:", error)
    return NextResponse.json(
      { error: "Failed to create employee", details: error?.message },
      { status: 500 }
    )
  }
}

