import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const recipes = await prisma.recipe.findMany({
      include: {
        category: true,
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    })

    const formattedRecipes = recipes.map((recipe) => ({
      id: recipe.id,
      name: recipe.name,
      description: recipe.description,
      preparationTime: recipe.preparationTime,
      servings: recipe.servings,
      cost: recipe.cost,
      price: recipe.price,
      status: recipe.status,
      categoryId: recipe.categoryId,
      categoryName: recipe.category.name,
      ingredients: recipe.ingredients.map((ri) => ({
        id: ri.ingredient.id,
        name: ri.ingredient.name,
        quantity: ri.quantity,
        unit: ri.ingredient.unit,
      })),
      createdAt: recipe.createdAt,
      updatedAt: recipe.updatedAt,
    }))

    return NextResponse.json(formattedRecipes)
  } catch (error) {
    console.error("Error fetching recipes:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Récupérer la première catégorie si non fournie
    let categoryId = body.categoryId
    if (!categoryId) {
      const firstCategory = await prisma.category.findFirst()
      categoryId = firstCategory?.id || 1
    }

    const recipe = await prisma.recipe.create({
      data: {
        name: body.name || "Nouvelle recette",
        description: body.description || "",
        preparationTime: body.preparationTime || 0,
        servings: body.servings || 1,
        cost: body.cost || 0,
        price: body.price || 0,
        status: body.status || "active",
        categoryId: categoryId,
        ingredients: {
          create: (body.ingredients || []).map((ing: any) => ({
            ingredientId: ing.ingredientId,
            quantity: ing.quantity,
          })),
        },
      },
      include: {
        category: true,
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
    })

    return NextResponse.json(recipe, { status: 201 })
  } catch (error) {
    console.error("Error creating recipe:", error)
    return NextResponse.json({ error: "Failed to create recipe" }, { status: 500 })
  }
}
