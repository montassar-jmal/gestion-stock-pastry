import { NextResponse } from "next/server"
import { query, execute } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const recipeId = Number.parseInt(id)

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
    >("SELECT * FROM article_stock WHERE recipeId = ?", [recipeId])

    if (stockRows.length === 0) {
      return NextResponse.json({ error: "Stock not found" }, { status: 404 })
    }

    return NextResponse.json(stockRows[0])
  } catch (error) {
    console.error("Error fetching article stock:", error)
    return NextResponse.json({ error: "Failed to fetch article stock" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const recipeId = Number.parseInt(id)
    const body = await request.json()

    // Vérifier si le stock existe
    const existing = await query<Array<{ id: number }>>(
      "SELECT id FROM article_stock WHERE recipeId = ?",
      [recipeId]
    )

    if (existing.length === 0) {
      // Créer le stock s'il n'existe pas
      await execute(
        "INSERT INTO article_stock (recipeId, stockPieces, minStock, maxStock) VALUES (?, ?, ?, ?)",
        [
          recipeId,
          Number(body.stockPieces) || 0,
          Number(body.minStock) || 0,
          Number(body.maxStock) || 100,
        ]
      )
      // Récupérer le stock créé par recipeId (plus fiable)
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
      >("SELECT * FROM article_stock WHERE recipeId = ?", [recipeId])
      if (newStock.length === 0) {
        throw new Error("Failed to retrieve created stock")
      }
      return NextResponse.json(newStock[0])
    }

    // Mettre à jour le stock existant
    await execute(
      "UPDATE article_stock SET stockPieces = ?, minStock = ?, maxStock = ? WHERE recipeId = ?",
      [
        Number(body.stockPieces) ?? 0,
        Number(body.minStock) ?? 0,
        Number(body.maxStock) ?? 100,
        recipeId,
      ]
    )

    const updatedStock = await query<
      Array<{
        id: number
        recipeId: number
        stockPieces: number
        minStock: number
        maxStock: number
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM article_stock WHERE recipeId = ?", [recipeId])

    return NextResponse.json(updatedStock[0])
  } catch (error: any) {
    console.error("Error updating article stock:", error)
    const errorMessage = String(error?.message || "")
    
    // Vérifier si c'est une erreur de table manquante
    if (errorMessage.includes("doesn't exist") || errorMessage.includes("Table") || errorMessage.includes("Unknown table")) {
      return NextResponse.json(
        {
          error: "Table article_stock n'existe pas",
          details: "Veuillez exécuter la migration SQL pour créer la table article_stock. Voir le fichier MIGRATION_ARTICLE_STOCK.md pour les instructions.",
          migrationRequired: true,
        },
        { status: 500 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to update article stock", details: error?.message || "Unknown error" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const recipeId = Number.parseInt(id)
    const body = await request.json()

    const quantity = Number(body.quantity) || 0
    const type = body.type || "add" // "add" ou "remove"

    // Récupérer le stock actuel
    const currentStock = await query<
      Array<{
        id: number
        stockPieces: number
      }>
    >("SELECT id, stockPieces FROM article_stock WHERE recipeId = ?", [recipeId])

    if (currentStock.length === 0) {
      // Créer le stock s'il n'existe pas
      const newStockPieces = type === "add" ? quantity : 0
      const result = await execute(
        "INSERT INTO article_stock (recipeId, stockPieces, minStock, maxStock) VALUES (?, ?, ?, ?)",
        [recipeId, newStockPieces, 0, 100]
      )
      // Récupérer le stock créé par recipeId (plus fiable que insertId)
      const createdStock = await query<
        Array<{
          id: number
          recipeId: number
          stockPieces: number
          minStock: number
          maxStock: number
          createdAt: Date
          updatedAt: Date
        }>
      >("SELECT * FROM article_stock WHERE recipeId = ?", [recipeId])
      
      if (createdStock.length > 0) {
        return NextResponse.json(createdStock[0])
      }
      
      throw new Error("Failed to retrieve created stock")
    }

    // Calculer le nouveau stock
    const currentPieces = currentStock[0].stockPieces
    const newStockPieces = type === "add" 
      ? currentPieces + quantity 
      : Math.max(0, currentPieces - quantity)

    // Mettre à jour le stock
    await execute(
      "UPDATE article_stock SET stockPieces = ? WHERE recipeId = ?",
      [newStockPieces, recipeId]
    )

    const updatedStock = await query<
      Array<{
        id: number
        recipeId: number
        stockPieces: number
        minStock: number
        maxStock: number
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM article_stock WHERE recipeId = ?", [recipeId])

    return NextResponse.json(updatedStock[0])
  } catch (error: any) {
    console.error("Error updating article stock:", error)
    const errorMessage = String(error?.message || "")
    
    // Vérifier si c'est une erreur de table manquante
    if (errorMessage.includes("doesn't exist") || errorMessage.includes("Table") || errorMessage.includes("Unknown table")) {
      return NextResponse.json(
        {
          error: "Table article_stock n'existe pas",
          details: "Veuillez exécuter la migration SQL pour créer la table article_stock. Voir le fichier MIGRATION_ARTICLE_STOCK.md pour les instructions.",
          migrationRequired: true,
        },
        { status: 500 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to update article stock", details: error?.message || "Unknown error" },
      { status: 500 }
    )
  }
}

