import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const ingredient = await prisma.ingredient.findUnique({
      where: { id: Number.parseInt(id) },
      include: {
        category: true,
        stockMovements: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    })

    if (!ingredient) {
      return NextResponse.json({ error: "Ingredient not found" }, { status: 404 })
    }

    return NextResponse.json(ingredient)
  } catch (error) {
    console.error("Error fetching ingredient:", error)
    return NextResponse.json({ error: "Failed to fetch ingredient" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params

    const ingredient = await prisma.ingredient.update({
      where: { id: Number.parseInt(id) },
      data: {
        name: body.name,
        quantity: body.quantity,
        unit: body.unit,
        unitCost: body.unitCost,
        minStock: body.minStock,
        maxStock: body.maxStock,
        categoryId: body.categoryId,
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : null,
      },
      include: {
        category: true,
      },
    })

    return NextResponse.json(ingredient)
  } catch (error) {
    console.error("Error updating ingredient:", error)
    return NextResponse.json({ error: "Failed to update ingredient" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.ingredient.delete({
      where: { id: Number.parseInt(id) },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting ingredient:", error)
    return NextResponse.json({ error: "Failed to delete ingredient" }, { status: 500 })
  }
}
