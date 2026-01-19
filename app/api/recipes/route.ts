import { NextResponse } from "next/server"
import { execute, query, withTransaction } from "@/lib/db"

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

function formatRecipes(recipes: RecipeRow[], ingredientRows: RecipeIngredientRow[]) {
  const ingredientsByRecipe = new Map<number, RecipeIngredientRow[]>()
  for (const row of ingredientRows) {
    const list = ingredientsByRecipe.get(row.recipeId) || []
    list.push(row)
    ingredientsByRecipe.set(row.recipeId, list)
  }

  return recipes.map((recipe) => ({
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
    ingredients: (ingredientsByRecipe.get(recipe.id) || []).map((ri) => ({
      id: ri.ingredientId,
      ingredientId: ri.ingredientId,
      name: ri.ingredientName,
      quantity: ri.quantity,
      unit: ri.ingredientUnit,
    })),
    createdAt: recipe.createdAt,
    updatedAt: recipe.updatedAt,
  }))
}

async function loadRecipesByIds(ids: number[]) {
  if (ids.length === 0) return []

  const placeholders = ids.map(() => "?").join(", ")
  const recipes = await query<RecipeRow[]>(
    `SELECT r.*, c.name AS categoryName
     FROM recipes r
     JOIN categories c ON c.id = r.categoryId
     WHERE r.id IN (${placeholders})
     ORDER BY r.name ASC`,
    ids
  )

  const ingredientRows = await query<RecipeIngredientRow[]>(
    `SELECT ri.recipeId, ri.ingredientId, ri.quantity,
        i.name AS ingredientName, i.unit AS ingredientUnit
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredientId
     WHERE ri.recipeId IN (${placeholders})`,
    ids
  )

  return formatRecipes(recipes, ingredientRows)
}

export async function GET() {
  try {
    const recipes = await query<RecipeRow[]>(
      `SELECT r.*, c.name AS categoryName
       FROM recipes r
       JOIN categories c ON c.id = r.categoryId
       ORDER BY r.name ASC`
    )

    if (recipes.length === 0) {
      return NextResponse.json([])
    }

    const recipeIds = recipes.map((recipe) => recipe.id)
    const ingredientRows = await query<RecipeIngredientRow[]>(
      `SELECT ri.recipeId, ri.ingredientId, ri.quantity,
        i.name AS ingredientName, i.unit AS ingredientUnit
       FROM recipe_ingredients ri
       JOIN ingredients i ON i.id = ri.ingredientId
       WHERE ri.recipeId IN (${recipeIds.map(() => "?").join(", ")})`,
      recipeIds
    )

    const formattedRecipes = formatRecipes(recipes, ingredientRows)
    return NextResponse.json(formattedRecipes)
  } catch (error) {
    console.error("Error fetching recipes:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const recipeId = await withTransaction(async (conn) => {
      let categoryId = body.categoryId
      if (categoryId) {
        const [categoryRows] = await conn.query<Array<{ id: number }>>(
          "SELECT id FROM categories WHERE id = ?",
          [categoryId]
        )
        if (!categoryRows[0]) {
          throw new Error("CATEGORY_NOT_FOUND")
        }
      } else {
        const [categoryRows] = await conn.query<Array<{ id: number }>>(
          "SELECT id FROM categories ORDER BY id ASC LIMIT 1"
        )
        if (categoryRows[0]) {
          categoryId = categoryRows[0].id
        } else {
          const [categoryResult] = await conn.execute(
            "INSERT INTO categories (name, description, color) VALUES (?, ?, ?)",
            ["Général", "", "#000000"]
          )
          categoryId = (categoryResult as { insertId: number }).insertId
        }
      }

      const ingredients = body.ingredients || []
      if (ingredients.length > 0) {
        const ingredientIds = ingredients.map((ing: any) => ing.ingredientId)
        const undefinedIds = ingredientIds.filter((id: number | undefined) => id === undefined)
        if (undefinedIds.length > 0) {
          throw new Error("INGREDIENT_ID_UNDEFINED")
        }
        const placeholders = ingredientIds.map(() => "?").join(", ")
        const [ingredientRows] = await conn.query<Array<{ id: number }>>(
          `SELECT id FROM ingredients WHERE id IN (${placeholders})`,
          ingredientIds
        )
        const foundIds = new Set(ingredientRows.map((row) => row.id))
        const missing = ingredientIds.filter((id: number) => !foundIds.has(id))
        if (missing.length > 0) {
          throw new Error("INGREDIENT_NOT_FOUND")
        }
      }

      // Vérifier si la colonne imageUrl existe
      let hasImageUrlColumn = false
      try {
        const [columns] = await conn.query<Array<{ Field: string }>>(
          "SHOW COLUMNS FROM recipes LIKE 'imageUrl'"
        )
        hasImageUrlColumn = columns.length > 0
      } catch (error) {
        // Si la vérification échoue, on continue sans imageUrl
        console.warn("Could not check for imageUrl column:", error)
      }

      // Construire la requête INSERT selon la présence de la colonne
      let insertQuery: string
      let params: Array<any>

      if (hasImageUrlColumn) {
        insertQuery = "INSERT INTO recipes (name, description, preparationTime, servings, cost, price, status, categoryId, imageUrl) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        params = [
          body.name || "Nouvelle recette",
          body.description ?? "",
          Number(body.preparationTime) || 0,
          Number(body.servings) || 1,
          Number(body.cost) || 0,
          Number(body.price) || 0,
          body.status || "active",
          categoryId ?? 1,
          body.imageUrl || null,
        ]
      } else {
        insertQuery = "INSERT INTO recipes (name, description, preparationTime, servings, cost, price, status, categoryId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        params = [
          body.name || "Nouvelle recette",
          body.description ?? "",
          Number(body.preparationTime) || 0,
          Number(body.servings) || 1,
          Number(body.cost) || 0,
          Number(body.price) || 0,
          body.status || "active",
          categoryId ?? 1,
        ]
      }

      const [result] = await conn.execute(insertQuery, (() => {
        const hasUndefined = params.some((param) => param === undefined)
        if (hasUndefined) {
          throw new Error("RECIPE_PARAM_UNDEFINED")
        }
        return params
      })())

      const recipeId = (result as { insertId: number }).insertId

      for (const ing of ingredients) {
        if (ing.ingredientId === undefined || ing.quantity === undefined) {
          throw new Error("RECIPE_INGREDIENT_PARAM_UNDEFINED")
        }
        await conn.execute(
          "INSERT INTO recipe_ingredients (recipeId, ingredientId, quantity) VALUES (?, ?, ?)",
          [recipeId, Number(ing.ingredientId), Number(ing.quantity) || 0]
        )
      }

      return recipeId
    })

    const recipes = await loadRecipesByIds([recipeId])
    const recipe = recipes[0]

    return NextResponse.json(recipe, { status: 201 })
  } catch (error: any) {
    if (error?.message === "CATEGORY_NOT_FOUND") {
      return NextResponse.json({ error: "Catégorie introuvable" }, { status: 400 })
    }
    if (error?.message === "INGREDIENT_NOT_FOUND") {
      return NextResponse.json({ error: "Ingrédient introuvable" }, { status: 400 })
    }
    if (error?.message === "INGREDIENT_ID_UNDEFINED") {
      return NextResponse.json({ error: "Ingrédient manquant dans la recette" }, { status: 400 })
    }
    if (error?.message === "RECIPE_PARAM_UNDEFINED") {
      return NextResponse.json({ error: "Paramètres de recette incomplets" }, { status: 400 })
    }
    if (error?.message === "RECIPE_INGREDIENT_PARAM_UNDEFINED") {
      return NextResponse.json({ error: "Quantité d'ingrédient manquante" }, { status: 400 })
    }
    
    // Vérifier si l'erreur concerne la colonne imageUrl manquante
    const errorMessage = String(error?.message || "")
    if (errorMessage.includes("imageUrl") || errorMessage.includes("Unknown column")) {
      return NextResponse.json(
        {
          error: "Colonne imageUrl manquante dans la base de données",
          details: "Veuillez exécuter la migration SQL pour ajouter la colonne imageUrl. Voir le fichier MIGRATION_IMAGE.md pour les instructions.",
          migrationRequired: true,
        },
        { status: 500 }
      )
    }
    
    console.error("Error creating recipe:", error)
    return NextResponse.json(
      {
        error: "Failed to create recipe",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    )
  }
}
