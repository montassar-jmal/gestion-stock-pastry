import { NextResponse } from "next/server"
import { query, execute, withTransaction } from "@/lib/db"

type RecipeRow = {
  id: number
  name: string
  description: string | null
  preparationTime: number
  servings: number
  cost: number
  price: number
  status: string
  categoryId: number
  categoryName: string
  imageUrl: string | null
  createdAt: Date
  updatedAt: Date
}

type RecipeIngredientRow = {
  recipeId: number
  ingredientId: number
  ingredientName: string
  ingredientUnit: string
  quantity: number
}

function formatRecipe(recipe: RecipeRow, ingredientRows: RecipeIngredientRow[]) {
  return {
    id: recipe.id,
    name: recipe.name,
    description: recipe.description,
    preparationTime: recipe.preparationTime,
    servings: recipe.servings,
    cost: recipe.cost,
    price: recipe.price,
    status: recipe.status,
    categoryId: recipe.categoryId,
    categoryName: recipe.categoryName,
    imageUrl: recipe.imageUrl,
    ingredients: ingredientRows.map((ri) => ({
      id: ri.ingredientId,
      ingredientId: ri.ingredientId,
      name: ri.ingredientName,
      quantity: ri.quantity,
      unit: ri.ingredientUnit,
    })),
    createdAt: recipe.createdAt,
    updatedAt: recipe.updatedAt,
  }
}

async function loadRecipeById(recipeId: number) {
  const recipeRows = await query<RecipeRow[]>(
    `SELECT r.*, c.name AS categoryName
     FROM recipes r
     JOIN categories c ON c.id = r.categoryId
     WHERE r.id = ?`,
    [recipeId]
  )
  if (recipeRows.length === 0) {
    return null
  }
  const recipe = recipeRows[0]

  const ingredientRows = await query<RecipeIngredientRow[]>(
    `SELECT ri.recipeId, ri.ingredientId, ri.quantity,
      i.name AS ingredientName, i.unit AS ingredientUnit
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredientId
     WHERE ri.recipeId = ?`,
    [recipeId]
  )

  return formatRecipe(recipe, ingredientRows)
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const recipeId = Number.parseInt(id)

    const recipeRows = await query<RecipeRow[]>(
      `SELECT r.*, c.name AS categoryName
       FROM recipes r
       JOIN categories c ON c.id = r.categoryId
       WHERE r.id = ?`,
      [recipeId]
    )
    const recipe = recipeRows[0]

    if (!recipe) {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 })
    }

    const ingredientRows = await query<RecipeIngredientRow[]>(
      `SELECT ri.recipeId, ri.ingredientId, ri.quantity,
        i.name AS ingredientName, i.unit AS ingredientUnit
       FROM recipe_ingredients ri
       JOIN ingredients i ON i.id = ri.ingredientId
       WHERE ri.recipeId = ?`,
      [recipeId]
    )

    return NextResponse.json(formatRecipe(recipe, ingredientRows))
  } catch (error) {
    console.error("Error fetching recipe:", error)
    return NextResponse.json({ error: "Failed to fetch recipe" }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const recipeId = Number.parseInt(id)

    // Mise à jour partielle - seulement les champs fournis
    const updates: string[] = []
    const values: any[] = []

    if (body.price !== undefined) {
      updates.push("price = ?")
      values.push(Number(body.price) || 0)
    }
    if (body.name !== undefined) {
      updates.push("name = ?")
      values.push(body.name)
    }
    if (body.description !== undefined) {
      updates.push("description = ?")
      values.push(body.description)
    }
    if (body.status !== undefined) {
      updates.push("status = ?")
      values.push(body.status)
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "Aucun champ à mettre à jour" }, { status: 400 })
    }

    values.push(recipeId)
    await execute(
      `UPDATE recipes SET ${updates.join(", ")} WHERE id = ?`,
      values
    )

    const recipe = await loadRecipeById(recipeId)
    if (!recipe) {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 })
    }

    return NextResponse.json(recipe)
  } catch (error: any) {
    console.error("Error updating recipe:", error)
    return NextResponse.json(
      { error: "Failed to update recipe", details: error?.message },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const recipeId = Number.parseInt(id)

    await withTransaction(async (conn) => {
      await conn.execute("DELETE FROM recipe_ingredients WHERE recipeId = ?", [recipeId])
      
      // Normaliser les valeurs
      const name = String(body.name || "Nouvelle recette").trim()
      const description = String(body.description ?? "").trim()
      const preparationTime = Number(body.preparationTime ?? body.prepTime ?? 0) || 0
      // Note: La table recipes n'a pas de colonne cookingTime, seulement preparationTime
      const servings = Number(body.servings ?? 1) || 1
      const cost = Number(body.cost ?? 0) || 0
      const price = Number(body.price ?? 0) || 0
      const status = body.status || "active"
      const categoryId = Number(body.categoryId ?? 1) || 1
      const imageUrl = body.imageUrl || null

      console.log("API Update recipe:", {
        recipeId,
        name,
        preparationTime,
        servings,
        cost,
        price,
        categoryId,
      })

      // La table recipes n'a pas de colonne cookingTime, seulement preparationTime
      await conn.execute(
        "UPDATE recipes SET name = ?, description = ?, preparationTime = ?, servings = ?, cost = ?, price = ?, status = ?, categoryId = ?, imageUrl = ? WHERE id = ?",
        [
          name,
          description,
          preparationTime,
          servings,
          cost,
          price,
          status,
          categoryId,
          imageUrl,
          recipeId,
        ]
      )

      const ingredients = body.ingredients || []
      for (const ing of ingredients) {
        await conn.execute(
          "INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity) VALUES (?, ?, ?)",
          [recipeId, Number(ing.ingredientId), Number(ing.quantity) || 0]
        )
      }
    })

    const recipeRows = await query<RecipeRow[]>(
      `SELECT r.*, c.name AS categoryName
       FROM recipes r
       JOIN categories c ON c.id = r.categoryId
       WHERE r.id = ?`,
      [recipeId]
    )
    const recipe = recipeRows[0]

    const ingredientRows = await query<RecipeIngredientRow[]>(
      `SELECT ri.recipeId, ri.ingredientId, ri.quantity,
        i.name AS ingredientName, i.unit AS ingredientUnit
       FROM recipe_ingredients ri
       JOIN ingredients i ON i.id = ri.ingredientId
       WHERE ri.recipeId = ?`,
      [recipeId]
    )

    return NextResponse.json(formatRecipe(recipe, ingredientRows))
  } catch (error: any) {
    console.error("Error updating recipe:", error)
    return NextResponse.json(
      {
        error: "Failed to update recipe",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const recipeId = Number.parseInt(id)

    // Vérifier si la recette est utilisée dans des commandes
    const orderItems = await query<Array<{ id: number; orderId: number }>>(
      "SELECT id, orderId FROM order_items WHERE recipeId = ?",
      [recipeId]
    )

    const hasOrderItems = orderItems.length > 0
    let affectedOrders: number[] = []

    await withTransaction(async (conn) => {
      if (hasOrderItems) {
        // Récupérer les IDs des commandes affectées avant suppression
        const orderIds = [...new Set(orderItems.map(item => item.orderId))]
        affectedOrders = orderIds

        // Supprimer les items de commande associés à cette recette
        await conn.execute("DELETE FROM order_items WHERE recipeId = ?", [recipeId])

        // Mettre à jour le totalAmount des commandes affectées
        for (const orderId of orderIds) {
          const remainingItems = await conn.query<Array<{ subtotal: number }>>(
            "SELECT subtotal FROM order_items WHERE orderId = ?",
            [orderId]
          )
          const newTotal = remainingItems.reduce((sum, item) => sum + Number(item.subtotal), 0)
          await conn.execute("UPDATE orders SET totalAmount = ? WHERE id = ?", [newTotal, orderId])
        }
      }

      // Supprimer d'abord les ingrédients de la recette (cascade)
      await conn.execute("DELETE FROM recipe_ingredients WHERE recipeId = ?", [recipeId])
      // Puis supprimer la recette
      await conn.execute("DELETE FROM recipes WHERE id = ?", [recipeId])
    })

    return NextResponse.json({ 
      success: true, 
      message: "Recette supprimée avec succès",
      affectedOrders: hasOrderItems ? affectedOrders : undefined,
      warning: hasOrderItems ? `Cette recette a été retirée de ${orderItems.length} article(s) dans ${affectedOrders.length} commande(s). Les totaux des commandes ont été recalculés.` : undefined
    })
  } catch (error: any) {
    console.error("Error deleting recipe:", error)
    
    // Vérifier si c'est une erreur de contrainte de clé étrangère
    if (error?.code === "ER_ROW_IS_REFERENCED_2" || error?.message?.includes("foreign key constraint")) {
      return NextResponse.json(
        { 
          error: "Impossible de supprimer cette recette",
          details: "Cette recette est utilisée dans des commandes ou d'autres éléments du système"
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { 
        error: "Failed to delete recipe",
        details: error?.message || "Une erreur inattendue s'est produite"
      },
      { status: 500 }
    )
  }
}
