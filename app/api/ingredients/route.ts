import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const ingredients = await prisma.ingredient.findMany({
      include: {
        category: true,
      },
      orderBy: {
        name: "asc",
      },
    })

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
        id: ingredient.id,
        name: ingredient.name,
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        unitCost: ingredient.unitCost,
        minStock: ingredient.minStock,
        maxStock: ingredient.maxStock,
        categoryId: ingredient.categoryId,
        categoryName: ingredient.category.name,
        expiryDate: ingredient.expiryDate,
        status,
        createdAt: ingredient.createdAt,
        updatedAt: ingredient.updatedAt,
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
      const firstCategory = await prisma.category.findFirst()
      if (!firstCategory) {
        return NextResponse.json(
          { error: "Aucune catégorie trouvée. Veuillez créer une catégorie d'abord." },
          { status: 400 }
        )
      }
      categoryId = firstCategory.id
    }

    // Vérifier que la catégorie existe
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    })

    if (!category) {
      return NextResponse.json(
        { error: `La catégorie avec l'ID ${categoryId} n'existe pas` },
        { status: 400 }
      )
    }

    // Vérifier si un ingrédient avec ce nom existe déjà
    const existingIngredient = await prisma.ingredient.findUnique({
      where: { name: body.name.trim() },
    })

    if (existingIngredient) {
      return NextResponse.json(
        { error: `Un ingrédient avec le nom "${body.name}" existe déjà` },
        { status: 409 }
      )
    }

    const ingredient = await prisma.ingredient.create({
      data: {
        name: body.name.trim(),
        quantity: Number(body.quantity) || 0,
        unit: body.unit || "kg",
        unitCost: Number(body.unitCost) || 0,
        minStock: Number(body.minStock) || 0,
        maxStock: Number(body.maxStock) || 100,
        categoryId: Number(categoryId),
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : null,
      } as any, // Type assertion to handle Prisma type inference
      include: {
        category: true,
      },
    })

    // Créer un mouvement de stock si quantité initiale > 0
    if (ingredient.quantity > 0) {
      await prisma.stockMovement.create({
        data: {
          ingredientId: ingredient.id,
          type: "in",
          quantity: ingredient.quantity,
          notes: "Stock initial",
        },
      })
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
    const categoryName = (ingredient as any).category?.name || category.name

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
    console.error("Error details:", {
      code: error?.code,
      message: error?.message,
      meta: error?.meta,
      stack: error?.stack,
    })
    
    // Handle Prisma unique constraint errors
    if (error.code === "P2002") {
      return NextResponse.json(
        { 
          error: "Un ingrédient avec ce nom existe déjà",
          details: error.meta?.target || "name"
        }, 
        { status: 409 }
      )
    }

    // Handle Prisma foreign key constraint errors
    if (error.code === "P2003") {
      return NextResponse.json(
        { 
          error: "La catégorie spécifiée n'existe pas",
          details: error.meta?.field_name || "categoryId"
        }, 
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        error: "Failed to create ingredient",
        details: error?.message || "Unknown error"
      }, 
      { status: 500 }
    )
  }
}
