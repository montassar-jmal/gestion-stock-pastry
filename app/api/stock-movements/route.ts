import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const movements = await prisma.stockMovement.findMany({
      include: {
        ingredient: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
    })

    const formattedMovements = movements.map((movement) => ({
      id: movement.id,
      ingredientId: movement.ingredientId,
      ingredientName: movement.ingredient.name,
      type: movement.type,
      quantity: movement.quantity,
      unit: movement.ingredient.unit,
      notes: movement.notes,
      createdAt: movement.createdAt,
    }))

    return NextResponse.json(formattedMovements)
  } catch (error) {
    console.error("Error fetching stock movements:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const movement = await prisma.stockMovement.create({
      data: {
        ingredientId: body.ingredientId,
        type: body.type,
        quantity: body.quantity,
        notes: body.notes || "",
      },
      include: {
        ingredient: true,
      },
    })

    return NextResponse.json(movement, { status: 201 })
  } catch (error) {
    console.error("Error creating stock movement:", error)
    return NextResponse.json({ error: "Failed to create stock movement" }, { status: 500 })
  }
}
