import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        client: true,
        items: {
          include: {
            recipe: true,
          },
        },
      },
      orderBy: {
        orderDate: "desc",
      },
    })

    const formattedOrders = orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      clientId: order.clientId,
      clientName: order.client.name,
      orderDate: order.orderDate,
      deliveryDate: order.deliveryDate,
      status: order.status,
      totalAmount: order.totalAmount,
      notes: order.notes,
      items: order.items.map((item) => ({
        id: item.id,
        recipeId: item.recipeId,
        recipeName: item.recipe.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    }))

    return NextResponse.json(formattedOrders)
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Récupérer le premier client si non fourni
    let clientId = body.clientId
    if (!clientId) {
      const firstClient = await prisma.client.findFirst()
      clientId = firstClient?.id || 1
    }

    const orderCount = await prisma.order.count()
    const orderNumber = `CMD-${String(orderCount + 1).padStart(5, "0")}`

    // Calculer le montant total
    let totalAmount = 0
    if (body.items && body.items.length > 0) {
      for (const item of body.items) {
        const recipe = await prisma.recipe.findUnique({
          where: { id: item.recipeId },
        })
        if (recipe) {
          totalAmount += (recipe.price || 0) * item.quantity
        }
      }
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        clientId: clientId,
        orderDate: new Date(),
        deliveryDate: body.deliveryDate ? new Date(body.deliveryDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: body.status || "pending",
        totalAmount: totalAmount,
        notes: body.notes || "",
        items: {
          create: (body.items || []).map((item: any) => {
            const unitPrice = 0 // Sera calculé depuis la recette
            return {
              recipeId: item.recipeId,
              quantity: item.quantity,
              unitPrice: unitPrice,
              subtotal: unitPrice * item.quantity,
            }
          }),
        },
      },
      include: {
        client: true,
        items: {
          include: {
            recipe: true,
          },
        },
      },
    })

    // Créer une alerte pour la nouvelle commande
    await prisma.alert.create({
      data: {
        type: "order",
        severity: "medium",
        message: "Nouvelle commande reçue",
        details: `Commande ${orderNumber} de ${order.client.name}`,
        isRead: false,
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
