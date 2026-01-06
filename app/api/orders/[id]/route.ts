import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const order = await prisma.order.findUnique({
      where: { id: Number.parseInt(id) },
      include: {
        client: true,
        items: {
          include: {
            recipe: true,
          },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error("Error fetching order:", error)
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json()
    const { id } = await params
    const orderId = Number.parseInt(id)

    // Supprimer les anciens items
    await prisma.orderItem.deleteMany({
      where: { orderId },
    })

    // Mettre à jour la commande
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        clientId: body.clientId,
        orderDate: new Date(body.orderDate),
        deliveryDate: new Date(body.deliveryDate),
        status: body.status,
        totalAmount: body.totalAmount,
        notes: body.notes,
        items: {
          create: (body.items || []).map((item: any) => ({
            recipeId: item.recipeId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.quantity * item.unitPrice,
          })),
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

    return NextResponse.json(order)
  } catch (error) {
    console.error("Error updating order:", error)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.order.delete({
      where: { id: Number.parseInt(id) },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting order:", error)
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 })
  }
}
