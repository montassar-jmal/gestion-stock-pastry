import { NextResponse } from "next/server"
import { query, withTransaction } from "@/lib/db"

type OrderRow = {
  id: number
  orderNumber: string
  clientId: number
  clientName: string
  orderDate: Date
  deliveryDate: Date
  status: string
  totalAmount: number
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

type OrderItemRow = {
  orderId: number
  id: number
  recipeId: number
  quantity: number
  unitPrice: number
  subtotal: number
  recipeName: string
}

function formatOrder(order: OrderRow, items: OrderItemRow[]) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    clientId: order.clientId,
    clientName: order.clientName,
    orderDate: order.orderDate,
    deliveryDate: order.deliveryDate,
    status: order.status,
    totalAmount: order.totalAmount,
    notes: order.notes,
    items: items.map((item) => ({
      id: item.id,
      recipeId: item.recipeId,
      recipeName: item.recipeName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
    })),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const orderId = Number.parseInt(id)

    const orderRows = await query<OrderRow[]>(
      `SELECT o.*, c.name AS clientName
       FROM orders o
       JOIN clients c ON c.id = o.clientId
       WHERE o.id = ?`,
      [orderId]
    )
    const order = orderRows[0]

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const items = await query<OrderItemRow[]>(
      `SELECT oi.id, oi.orderId, oi.recipeId, oi.quantity, oi.unitPrice, oi.subtotal,
        r.name AS recipeName
       FROM order_items oi
       JOIN recipes r ON r.id = oi.recipeId
       WHERE oi.orderId = ?`,
      [orderId]
    )

    return NextResponse.json(formatOrder(order, items))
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

    await withTransaction(async (conn) => {
      await conn.execute("DELETE FROM order_items WHERE orderId = ?", [orderId])
      await conn.execute(
        "UPDATE orders SET clientId = ?, orderDate = ?, deliveryDate = ?, status = ?, totalAmount = ?, notes = ? WHERE id = ?",
        [
          Number(body.clientId) || 1,
          body.orderDate ? new Date(body.orderDate) : new Date(),
          body.deliveryDate ? new Date(body.deliveryDate) : new Date(),
          body.status || "pending",
          Number(body.totalAmount) || 0,
          body.notes ?? "",
          orderId,
        ]
      )

      const items = body.items || []
      for (const item of items) {
        await conn.execute(
          "INSERT INTO order_items (orderId, recipeId, quantity, unitPrice, subtotal) VALUES (?, ?, ?, ?, ?)",
          [
            orderId,
            Number(item.recipeId),
            Number(item.quantity) || 0,
            Number(item.unitPrice) || 0,
            (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
          ]
        )
      }
    })

    const orderRows = await query<OrderRow[]>(
      `SELECT o.*, c.name AS clientName
       FROM orders o
       JOIN clients c ON c.id = o.clientId
       WHERE o.id = ?`,
      [orderId]
    )
    const order = orderRows[0]

    const items = await query<OrderItemRow[]>(
      `SELECT oi.id, oi.orderId, oi.recipeId, oi.quantity, oi.unitPrice, oi.subtotal,
        r.name AS recipeName
       FROM order_items oi
       JOIN recipes r ON r.id = oi.recipeId
       WHERE oi.orderId = ?`,
      [orderId]
    )

    return NextResponse.json(formatOrder(order, items))
  } catch (error: any) {
    console.error("Error updating order:", error)
    return NextResponse.json(
      {
        error: "Failed to update order",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const orderId = Number.parseInt(id)
    await withTransaction(async (conn) => {
      await conn.execute("DELETE FROM order_items WHERE orderId = ?", [orderId])
      await conn.execute("DELETE FROM orders WHERE id = ?", [orderId])
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting order:", error)
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 })
  }
}
