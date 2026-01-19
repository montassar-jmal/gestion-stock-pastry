import { NextResponse } from "next/server"
import { execute, query, withTransaction } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const categoryId = Number.parseInt(id)

    const categoryRows = await query<
      Array<{
        id: number
        name: string
        description: string | null
        color: string | null
        createdAt: Date
        updatedAt: Date
      }>
    >("SELECT * FROM categories WHERE id = ?", [categoryId])

    const category = categoryRows[0]

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }

    const ingredients = await query<Array<Record<string, unknown>>>(
      "SELECT * FROM ingredients WHERE categoryId = ? ORDER BY name ASC",
      [categoryId]
    )
    const recipes = await query<Array<Record<string, unknown>>>(
      "SELECT * FROM recipes WHERE categoryId = ? ORDER BY name ASC",
      [categoryId]
    )

    return NextResponse.json({ ...category, ingredients, recipes })
  } catch (error) {
    console.error("Error fetching category:", error)
    return NextResponse.json({ error: "Failed to fetch category" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const categoryId = Number.parseInt(id)

    await execute("UPDATE categories SET name = ?, description = ?, color = ? WHERE id = ?", [
      body.name,
      body.description,
      body.color,
      categoryId,
    ])

    const rows = await query<Array<Record<string, unknown>>>("SELECT * FROM categories WHERE id = ?", [
      categoryId,
    ])
    const category = rows[0]

    return NextResponse.json(category)
  } catch (error) {
    console.error("Error updating category:", error)
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const categoryId = Number.parseInt(id)

    // Vérifier si la catégorie est utilisée
    const [ingredients, recipes] = await Promise.all([
      query<Array<{ id: number }>>("SELECT id FROM ingredients WHERE categoryId = ? LIMIT 1", [categoryId]),
      query<Array<{ id: number }>>("SELECT id FROM recipes WHERE categoryId = ? LIMIT 1", [categoryId])
    ])

    const hasIngredients = ingredients.length > 0
    const hasRecipes = recipes.length > 0

    if (hasIngredients || hasRecipes) {
      // Trouver une autre catégorie pour réaffecter les éléments
      const otherCategories = await query<Array<{ id: number }>>(
        "SELECT id FROM categories WHERE id != ? ORDER BY id ASC LIMIT 1",
        [categoryId]
      )

      if (otherCategories.length === 0) {
        return NextResponse.json(
          {
            error: "Impossible de supprimer cette catégorie",
            details: "Cette catégorie est utilisée et il n'existe pas d'autre catégorie pour réaffecter les éléments. Veuillez créer une autre catégorie d'abord."
          },
          { status: 409 }
        )
      }

      const replacementCategoryId = otherCategories[0].id

      // Compter les éléments avant réaffectation
      const [ingredientCount, recipeCount] = await Promise.all([
        hasIngredients ? query<Array<{ count: number }>>(
          "SELECT COUNT(*) as count FROM ingredients WHERE categoryId = ?",
          [categoryId]
        ) : Promise.resolve([{ count: 0 }]),
        hasRecipes ? query<Array<{ count: number }>>(
          "SELECT COUNT(*) as count FROM recipes WHERE categoryId = ?",
          [categoryId]
        ) : Promise.resolve([{ count: 0 }])
      ])

      const ingredientCountValue = ingredientCount[0]?.count || 0
      const recipeCountValue = recipeCount[0]?.count || 0

      await withTransaction(async (conn) => {
        // Réaffecter les ingrédients à une autre catégorie
        if (hasIngredients) {
          await conn.execute(
            "UPDATE ingredients SET categoryId = ? WHERE categoryId = ?",
            [replacementCategoryId, categoryId]
          )
        }

        // Réaffecter les recettes à une autre catégorie
        if (hasRecipes) {
          await conn.execute(
            "UPDATE recipes SET categoryId = ? WHERE categoryId = ?",
            [replacementCategoryId, categoryId]
          )
        }

        // Supprimer la catégorie
        await conn.execute("DELETE FROM categories WHERE id = ?", [categoryId])
      })

      return NextResponse.json({
        success: true,
        message: "Catégorie supprimée avec succès",
        warning: hasIngredients || hasRecipes
          ? `${ingredientCountValue > 0 ? `${ingredientCountValue} ingrédient(s)` : ''}${ingredientCountValue > 0 && recipeCountValue > 0 ? ' et ' : ''}${recipeCountValue > 0 ? `${recipeCountValue} recette(s)` : ''} ${ingredientCountValue + recipeCountValue > 1 ? 'ont été' : 'a été'} réaffecté${ingredientCountValue + recipeCountValue > 1 ? 's' : ''} à une autre catégorie.`
          : undefined,
        reassigned: {
          ingredients: ingredientCountValue,
          recipes: recipeCountValue
        }
      })
    }

    // Si la catégorie n'est pas utilisée, suppression simple
    await execute("DELETE FROM categories WHERE id = ?", [categoryId])

    return NextResponse.json({ success: true, message: "Catégorie supprimée avec succès" })
  } catch (error: any) {
    console.error("Error deleting category:", error)
    
    // Vérifier si c'est une erreur de contrainte de clé étrangère
    if (error?.code === "ER_ROW_IS_REFERENCED_2" || error?.message?.includes("foreign key constraint")) {
      return NextResponse.json(
        {
          error: "Impossible de supprimer cette catégorie",
          details: "Cette catégorie est utilisée par des ingrédients ou des recettes"
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      {
        error: "Failed to delete category",
        details: error?.message || "Une erreur inattendue s'est produite"
      },
      { status: 500 }
    )
  }
}
