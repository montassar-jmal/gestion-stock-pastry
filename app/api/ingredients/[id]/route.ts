import { NextResponse } from "next/server"
import { execute, query, withTransaction } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const ingredientId = Number.parseInt(id)
    const ingredientRows = await query<
      Array<{
        id: number
        name: string
        quantity: number
        unit: string
        unitCost: number
        minStock: number
        maxStock: number
        categoryId: number
        supplierId: number
        expiryDate: Date | null
        createdAt: Date
        updatedAt: Date
        categoryName: string
        categoryDescription: string | null
        categoryColor: string | null
        categoryCreatedAt: Date
        categoryUpdatedAt: Date
      }>
    >(
      `SELECT i.*, c.name AS categoryName, c.description AS categoryDescription, c.color AS categoryColor,
        c.createdAt AS categoryCreatedAt, c.updatedAt AS categoryUpdatedAt
       FROM ingredients i
       JOIN categories c ON c.id = i.categoryId
       WHERE i.id = ?`,
      [ingredientId]
    )

    const ingredient = ingredientRows[0]

    if (!ingredient) {
      return NextResponse.json({ error: "Ingredient not found" }, { status: 404 })
    }

    const stockMovements = await query<Array<Record<string, unknown>>>(
      "SELECT * FROM stock_movements WHERE ingredientId = ? ORDER BY createdAt DESC LIMIT 10",
      [ingredientId]
    )

    const {
      categoryName,
      categoryDescription,
      categoryColor,
      categoryCreatedAt,
      categoryUpdatedAt,
      ...ingredientData
    } = ingredient

    const category = {
      id: ingredient.categoryId,
      name: categoryName,
      description: categoryDescription,
      color: categoryColor,
      createdAt: categoryCreatedAt,
      updatedAt: categoryUpdatedAt,
    }

    return NextResponse.json({ ...ingredientData, category, stockMovements })
  } catch (error) {
    console.error("Error fetching ingredient:", error)
    return NextResponse.json({ error: "Failed to fetch ingredient" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const ingredientId = Number.parseInt(id)

    const currentRows = await query<Array<{ supplierId: number }>>(
      "SELECT supplierId FROM ingredients WHERE id = ?",
      [ingredientId]
    )
    const current = currentRows[0]
    if (!current) {
      return NextResponse.json({ error: "Ingredient not found" }, { status: 404 })
    }

    // Normaliser les valeurs
    const name = String(body.name || "").trim()
    const quantity = Number(body.quantity ?? body.currentStock ?? 0) || 0
    const unit = String(body.unit || "kg")
    const unitCost = Number(body.unitCost ?? body.pricePerUnit ?? body.unitPrice ?? 0) || 0
    const minStock = Number(body.minStock ?? 0) || 0
    const maxStock = Number(body.maxStock ?? 100) || 100
    const categoryId = Number(body.categoryId ?? 1) || 1
    const supplierId = Number(body.supplierId ?? current.supplierId) || current.supplierId
    const expiryDate = body.expiryDate ? new Date(body.expiryDate) : null

    console.log("API Update ingredient:", {
      ingredientId,
      name,
      quantity,
      unit,
      unitCost,
      minStock,
      maxStock,
      categoryId,
      supplierId,
    })

    await execute(
      "UPDATE ingredients SET name = ?, quantity = ?, unit = ?, unitCost = ?, minStock = ?, maxStock = ?, categoryId = ?, supplierId = ?, expiryDate = ? WHERE id = ?",
      [
        name,
        quantity,
        unit,
        unitCost,
        minStock,
        maxStock,
        categoryId,
        supplierId,
        expiryDate,
        ingredientId,
      ]
    )

    const ingredientRows = await query<
      Array<{
        id: number
        name: string
        quantity: number
        unit: string
        unitCost: number
        minStock: number
        maxStock: number
        categoryId: number
        supplierId: number
        expiryDate: Date | null
        createdAt: Date
        updatedAt: Date
        categoryName: string
        categoryDescription: string | null
        categoryColor: string | null
        categoryCreatedAt: Date
        categoryUpdatedAt: Date
      }>
    >(
      `SELECT i.*, c.name AS categoryName, c.description AS categoryDescription, c.color AS categoryColor,
        c.createdAt AS categoryCreatedAt, c.updatedAt AS categoryUpdatedAt
       FROM ingredients i
       JOIN categories c ON c.id = i.categoryId
       WHERE i.id = ?`,
      [ingredientId]
    )
    const ingredient = ingredientRows[0]

    const stockPercentage = ingredient.maxStock > 0 ? (ingredient.quantity / ingredient.maxStock) * 100 : 0
    let status = "ok"

    if (ingredient.quantity <= 0) {
      status = "out"
    } else if (ingredient.quantity <= ingredient.minStock * 0.5) {
      status = "critical"
    } else if (ingredient.quantity <= ingredient.minStock) {
      status = "low"
    } else if (stockPercentage >= 90) {
      status = "overstock"
    }

    const formattedIngredient = {
      id: ingredient.id,
      name: ingredient.name,
      category: ingredient.categoryName,
      categoryName: ingredient.categoryName,
      categoryId: ingredient.categoryId,
      currentStock: ingredient.quantity,
      quantity: ingredient.quantity,
      unit: ingredient.unit,
      unitCost: ingredient.unitCost,
      unitPrice: ingredient.unitCost,
      pricePerUnit: ingredient.unitCost,
      minStock: ingredient.minStock,
      maxStock: ingredient.maxStock,
      expiryDate: ingredient.expiryDate,
      status: status as "ok" | "low" | "critical" | "out",
      createdAt: ingredient.createdAt,
      lastUpdated: ingredient.updatedAt,
      updatedAt: ingredient.updatedAt,
    }

    return NextResponse.json(formattedIngredient)
  } catch (error) {
    console.error("Error updating ingredient:", error)
    return NextResponse.json({ error: "Failed to update ingredient" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const ingredientId = Number.parseInt(id)
    await withTransaction(async (conn) => {
      await conn.execute("DELETE FROM stock_movements WHERE ingredientId = ?", [ingredientId])
      await conn.execute("DELETE FROM recipe_ingredients WHERE ingredientId = ?", [ingredientId])
      await conn.execute("DELETE FROM ingredients WHERE id = ?", [ingredientId])
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting ingredient:", error)
    return NextResponse.json({ error: "Failed to delete ingredient" }, { status: 500 })
  }
}
