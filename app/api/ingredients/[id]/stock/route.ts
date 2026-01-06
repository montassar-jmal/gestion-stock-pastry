import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const ingredientId = Number.parseInt(id)

    // Récupérer l'ingrédient actuel
    const ingredient = await prisma.ingredient.findUnique({
      where: { id: ingredientId },
    })

    if (!ingredient) {
      return NextResponse.json({ error: "Ingredient not found" }, { status: 404 })
    }

    // Calculer la nouvelle quantité
    const newQuantity = body.type === "in" ? ingredient.quantity + body.quantity : ingredient.quantity - body.quantity

    // Mettre à jour la quantité
    const updatedIngredient = await prisma.ingredient.update({
      where: { id: ingredientId },
      data: { quantity: newQuantity },
      include: {
        category: true,
      },
    })

    // Créer un mouvement de stock
    await prisma.stockMovement.create({
      data: {
        ingredientId,
        type: body.type,
        quantity: body.quantity,
        notes: body.notes || "",
      },
    })

    // Créer une alerte si le stock est faible
    if (newQuantity <= ingredient.minStock) {
      await prisma.alert.create({
        data: {
          type: "stock",
          severity: newQuantity <= ingredient.minStock * 0.5 ? "critical" : "high",
          message: `Stock faible: ${ingredient.name}`,
          details: `Quantité actuelle: ${newQuantity}${ingredient.unit}, Minimum: ${ingredient.minStock}${ingredient.unit}`,
          isRead: false,
        },
      })
    }

    return NextResponse.json(updatedIngredient)
  } catch (error) {
    console.error("Error updating stock:", error)
    return NextResponse.json({ error: "Failed to update stock" }, { status: 500 })
  }
}
