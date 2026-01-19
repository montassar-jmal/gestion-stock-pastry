import { NextResponse } from "next/server"
import { query, execute, withTransaction } from "@/lib/db"

export async function GET() {
  try {
    const stockRows = await query<
      Array<{
        id: number
        recipeId: number
        stockPieces: number
        minStock: number
        maxStock: number
        createdAt: Date
        updatedAt: Date
      }>
    >(
      `SELECT ast.* 
       FROM article_stock ast
       ORDER BY ast.updatedAt DESC`
    )

    return NextResponse.json(stockRows)
  } catch (error) {
    console.error("Error fetching article stock:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.recipeId) {
      return NextResponse.json({ error: "recipeId est requis" }, { status: 400 })
    }

    // Vérifier si le stock existe déjà pour cette recette
    const existing = await query<Array<{ id: number }>>(
      "SELECT id FROM article_stock WHERE recipeId = ?",
      [body.recipeId]
    )

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Le stock pour cette recette existe déjà. Utilisez PUT pour mettre à jour." },
        { status: 409 }
      )
    }

    const result = await execute(
      "INSERT INTO article_stock (recipeId, stockPieces, minStock, maxStock) VALUES (?, ?, ?, ?)",
      [
        Number(body.recipeId),
        Number(body.stockPieces) || 0,
        Number(body.minStock) || 0,
        Number(body.maxStock) || 100,
      ]
    )

    const newStock = await query<
      Array<{
        id: number
        recipeId: number
        stockPieces: number
        minStock: number
        maxStock: number
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM article_stock WHERE id = ?", [result.insertId])

    return NextResponse.json(newStock[0], { status: 201 })
  } catch (error: any) {
    console.error("Error creating article stock:", error)
    return NextResponse.json(
      { error: "Failed to create article stock", details: error?.message },
      { status: 500 }
    )
  }
}

