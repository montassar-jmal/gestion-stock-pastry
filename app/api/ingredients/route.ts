import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function GET() {
  try {
    const ingredients = await query<
      Array<{
        id: number
        name: string
        quantity: number
        unit: string
        unitCost: number
        minStock: number
        maxStock: number
        categoryId: number
        expiryDate: Date | null
        createdAt: Date
        updatedAt: Date
        categoryName: string
      }>
    >(
      `SELECT i.*, c.name AS categoryName
       FROM ingredients i
       JOIN categories c ON c.id = i.categoryId
       ORDER BY i.name ASC`
    )

    const formattedIngredients = ingredients.map((ingredient) => {
      const stockPercentage = (ingredient.quantity / ingredient.maxStock) * 100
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

      return {
        id: Number(ingredient.id),
        name: ingredient.name,
        quantity: Number(ingredient.quantity ?? 0),
        currentStock: Number(ingredient.quantity ?? 0),
        unit: ingredient.unit,
        unitCost: Number(ingredient.unitCost ?? 0),
        unitPrice: Number(ingredient.unitCost ?? 0),
        pricePerUnit: Number(ingredient.unitCost ?? 0),
        minStock: Number(ingredient.minStock ?? 0),
        maxStock: Number(ingredient.maxStock ?? 100),
        categoryId: Number(ingredient.categoryId ?? 0),
        categoryName: ingredient.categoryName,
        expiryDate: ingredient.expiryDate,
        status,
        createdAt: ingredient.createdAt,
        updatedAt: ingredient.updatedAt,
        lastUpdated: ingredient.updatedAt,
      }
    })

    return NextResponse.json(formattedIngredients)
  } catch (error) {
    console.error("Error fetching ingredients:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    let body
    try {
      body = await request.json()
      console.log("Received ingredient data:", JSON.stringify(body, null, 2))
    } catch (parseError) {
      console.error("Error parsing request body:", parseError)
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      )
    }

    // Validation
    if (!body.name || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Le nom de l'ingrédient est requis" },
        { status: 400 }
      )
    }

    // Récupérer la première catégorie si non fournie
    let categoryId = body.categoryId

    if (!categoryId) {
      const categoryRows = await query<Array<{ id: number }>>(
        "SELECT id FROM categories ORDER BY id ASC LIMIT 1"
      )
      const firstCategory = categoryRows[0]
      if (!firstCategory) {
        return NextResponse.json(
          { error: "Aucune catégorie trouvée. Veuillez créer une catégorie d'abord." },
          { status: 400 }
        )
      }
      categoryId = firstCategory.id
    }

    // Récupérer le premier fournisseur si non fourni (ou en créer un par défaut)
    let supplierId = body.supplierId
    if (!supplierId) {
      const supplierRows = await query<Array<{ id: number }>>(
        "SELECT id FROM suppliers ORDER BY id ASC LIMIT 1"
      )
      const firstSupplier = supplierRows[0]
      if (!firstSupplier) {
        const supplierResult = await execute(
          "INSERT INTO suppliers (name, contact, email, phone, address) VALUES (?, ?, ?, ?, ?)",
          ["Fournisseur par défaut", "", "", "", ""]
        )
        supplierId = supplierResult.insertId
      } else {
        supplierId = firstSupplier.id
      }
    }

    // Vérifier que la catégorie existe
    const categoryRows = await query<Array<Record<string, unknown>>>(
      "SELECT * FROM categories WHERE id = ?",
      [categoryId]
    )
    const category = categoryRows[0]

    if (!category) {
      return NextResponse.json(
        { error: `La catégorie avec l'ID ${categoryId} n'existe pas` },
        { status: 400 }
      )
    }

    // Vérifier si un ingrédient avec ce nom existe déjà
    const existingRows = await query<Array<{ id: number }>>(
      "SELECT id FROM ingredients WHERE name = ?",
      [body.name.trim()]
    )
    const existingIngredient = existingRows[0]

    if (existingIngredient) {
      return NextResponse.json(
        { error: `Un ingrédient avec le nom "${body.name}" existe déjà` },
        { status: 409 }
      )
    }

    const result = await execute(
      "INSERT INTO ingredients (name, quantity, unit, unitCost, minStock, maxStock, categoryId, supplierId, expiryDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        body.name.trim(),
        Number(body.quantity) || 0,
        body.unit || "kg",
        Number(body.unitCost) || 0,
        Number(body.minStock) || 0,
        Number(body.maxStock) || 100,
        Number(categoryId),
        Number(supplierId),
        body.expiryDate ? new Date(body.expiryDate) : null,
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
        expiryDate: Date | null
        createdAt: Date
        updatedAt: Date
        categoryName: string
      }>
    >(
      `SELECT i.*, c.name AS categoryName
       FROM ingredients i
       JOIN categories c ON c.id = i.categoryId
       WHERE i.id = ?`,
      [result.insertId]
    )
    const ingredient = ingredientRows[0]

    // Créer un mouvement de stock si quantité initiale > 0
    if (ingredient.quantity > 0) {
      await execute(
        "INSERT INTO stock_movements (ingredientId, type, quantity, notes) VALUES (?, ?, ?, ?)",
        [ingredient.id, "in", ingredient.quantity, "Stock initial"]
      )
    }

    // Formater la réponse pour correspondre au format attendu par le contexte
    const stockPercentage = (ingredient.quantity / ingredient.maxStock) * 100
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

    // Use the category we already fetched, or get it from the included relation
    const categoryName = ingredient.categoryName || (category as any).name

    const formattedIngredient = {
      id: ingredient.id,
      name: ingredient.name,
      category: categoryName,
      categoryName: categoryName,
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

    return NextResponse.json(formattedIngredient, { status: 201 })
  } catch (error: any) {
    console.error("Error creating ingredient:", error)
    return NextResponse.json(
      {
        error: "Failed to create ingredient",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    )
  }
}
