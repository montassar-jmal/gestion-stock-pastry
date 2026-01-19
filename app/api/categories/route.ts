import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET() {
  try {
    const rows = await query<
      Array<{
        id: number
        name: string
        description: string | null
        color: string | null
        createdAt: Date
        updatedAt: Date
        ingredientsCount: number
        recipesCount: number
      }>
    >(
      `SELECT c.*,
        (SELECT COUNT(*) FROM ingredients i WHERE i.categoryId = c.id) AS ingredientsCount,
        (SELECT COUNT(*) FROM recipes r WHERE r.categoryId = c.id) AS recipesCount
       FROM categories c
       ORDER BY c.name ASC`
    )

    const categories = rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      _count: {
        ingredients: Number(row.ingredientsCount || 0),
        recipes: Number(row.recipesCount || 0),
      },
    }))

    return NextResponse.json(categories)
  } catch (error) {
    console.error("Error fetching categories:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const result = await execute(
      "INSERT INTO categories (name, description, color) VALUES (?, ?, ?)",
      [body.name, body.description || "", body.color || "#000000"]
    )

    const rows = await query<
      Array<{
        id: number
        name: string
        description: string | null
        color: string | null
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM categories WHERE id = ?", [result.insertId])

    const category = rows[0]
    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    console.error("Error creating category:", error)
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 })
  }
}
