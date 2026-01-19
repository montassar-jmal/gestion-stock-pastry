import { NextResponse } from "next/server"
import { withTransaction } from "@/lib/db"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const ingredientId = Number.parseInt(id)

    const updatedIngredient = await withTransaction(async (conn) => {
      const [ingredientRows] = await conn.query<
        Array<{
          id: number
          name: string
          quantity: number
          unit: string
          minStock: number
          categoryId: number
        }>
      >("SELECT id, name, quantity, unit, minStock, categoryId FROM ingredients WHERE id = ?", [ingredientId])

      const ingredient = ingredientRows[0]

      if (!ingredient) {
        return null
      }

      // S'assurer que le type est bien "in" ou "out"
      // Vérifier explicitement le type reçu et le normaliser
      const receivedType = String(body.type || "").toLowerCase().trim()
      const type = receivedType === "in" ? "in" : "out"
      const quantity = Math.abs(Number(body.quantity) || 0)
      
      // Log pour débogage
      console.log("Stock update API:", {
        ingredientId,
        currentQuantity: ingredient.quantity,
        receivedType: body.type,
        normalizedType: type,
        quantity,
        willAdd: type === "in",
        calculatedNewQuantity: type === "in" 
          ? ingredient.quantity + quantity 
          : ingredient.quantity - quantity
      })
      
      const newQuantity = type === "in" 
        ? ingredient.quantity + quantity 
        : Math.max(0, ingredient.quantity - quantity) // Empêcher les valeurs négatives

      await conn.execute("UPDATE ingredients SET quantity = ? WHERE id = ?", [newQuantity, ingredientId])

      await conn.execute(
        "INSERT INTO stock_movements (ingredientId, type, quantity, notes) VALUES (?, ?, ?, ?)",
        [ingredientId, type, quantity, body.notes || body.reason || ""]
      )

      if (newQuantity <= ingredient.minStock) {
        await conn.execute(
          "INSERT INTO alerts (type, severity, message, details, isRead) VALUES (?, ?, ?, ?, ?)",
          [
            "stock",
            newQuantity <= ingredient.minStock * 0.5 ? "critical" : "high",
            `Stock faible: ${ingredient.name}`,
            `Quantité actuelle: ${newQuantity}${ingredient.unit}, Minimum: ${ingredient.minStock}${ingredient.unit}`,
            false,
          ]
        )
      }

      const [rows] = await conn.query<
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

      const updated = rows[0]
      if (!updated) {
        return null
      }

      const stockPercentage = updated.maxStock > 0 ? (updated.quantity / updated.maxStock) * 100 : 0
      let status = "ok"

      if (updated.quantity <= 0) {
        status = "out"
      } else if (updated.quantity <= updated.minStock * 0.5) {
        status = "critical"
      } else if (updated.quantity <= updated.minStock) {
        status = "low"
      } else if (stockPercentage >= 90) {
        status = "overstock"
      }

      return {
        id: updated.id,
        name: updated.name,
        category: updated.categoryName,
        categoryName: updated.categoryName,
        categoryId: updated.categoryId,
        currentStock: updated.quantity,
        quantity: updated.quantity,
        unit: updated.unit,
        unitCost: updated.unitCost,
        unitPrice: updated.unitCost,
        pricePerUnit: updated.unitCost,
        minStock: updated.minStock,
        maxStock: updated.maxStock,
        expiryDate: updated.expiryDate,
        status: status as "ok" | "low" | "critical" | "out",
        createdAt: updated.createdAt,
        lastUpdated: updated.updatedAt,
        updatedAt: updated.updatedAt,
      }
    })

    if (!updatedIngredient) {
      return NextResponse.json({ error: "Ingredient not found" }, { status: 404 })
    }

    return NextResponse.json(updatedIngredient)
  } catch (error) {
    console.error("Error updating stock:", error)
    return NextResponse.json({ error: "Failed to update stock" }, { status: 500 })
  }
}
