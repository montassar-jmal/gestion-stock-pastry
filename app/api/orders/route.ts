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

function formatOrders(orders: OrderRow[], items: OrderItemRow[]) {
  const itemsByOrder = new Map<number, OrderItemRow[]>()
  for (const item of items) {
    const list = itemsByOrder.get(item.orderId) || []
    list.push(item)
    itemsByOrder.set(item.orderId, list)
  }

  return orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    clientId: order.clientId,
    clientName: order.clientName,
    orderDate: order.orderDate,
    deliveryDate: order.deliveryDate,
    status: order.status,
    totalAmount: order.totalAmount,
    notes: order.notes,
    items: (itemsByOrder.get(order.id) || []).map((item) => ({
      id: item.id,
      recipeId: item.recipeId,
      recipeName: item.recipeName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
    })),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  }))
}

async function loadOrdersByIds(ids: number[]) {
  if (ids.length === 0) return []
  const placeholders = ids.map(() => "?").join(", ")

  const orders = await query<OrderRow[]>(
    `SELECT o.*, c.name AS clientName
     FROM orders o
     JOIN clients c ON c.id = o.clientId
     WHERE o.id IN (${placeholders})
     ORDER BY o.orderDate DESC`,
    ids
  )

  const items = await query<OrderItemRow[]>(
    `SELECT oi.id, oi.orderId, oi.recipeId, oi.quantity, oi.unitPrice, oi.subtotal,
      r.name AS recipeName
     FROM order_items oi
     JOIN recipes r ON r.id = oi.recipeId
     WHERE oi.orderId IN (${placeholders})`,
    ids
  )

  return formatOrders(orders, items)
}

export async function GET() {
  try {
    const orders = await query<OrderRow[]>(
      `SELECT o.*, c.name AS clientName
       FROM orders o
       JOIN clients c ON c.id = o.clientId
       ORDER BY o.orderDate DESC`
    )

    if (orders.length === 0) {
      return NextResponse.json([])
    }

    const orderIds = orders.map((order) => order.id)
    const items = await query<OrderItemRow[]>(
      `SELECT oi.id, oi.orderId, oi.recipeId, oi.quantity, oi.unitPrice, oi.subtotal,
        r.name AS recipeName
       FROM order_items oi
       JOIN recipes r ON r.id = oi.recipeId
       WHERE oi.orderId IN (${orderIds.map(() => "?").join(", ")})`,
      orderIds
    )

    const formattedOrders = formatOrders(orders, items)
    return NextResponse.json(formattedOrders)
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const orderId = await withTransaction(async (conn) => {
      let clientId = body.clientId
      if (clientId) {
        const [clientRows] = await conn.query<Array<{ id: number }>>(
          "SELECT id FROM clients WHERE id = ?",
          [clientId]
        )
        if (!clientRows[0]) {
          clientId = undefined
        }
      }

      if (!clientId) {
        const [clientRows] = await conn.query<Array<{ id: number }>>(
          "SELECT id FROM clients ORDER BY id ASC LIMIT 1"
        )
        if (clientRows[0]) {
          clientId = clientRows[0].id
        } else {
          const [clientResult] = await conn.execute(
            "INSERT INTO clients (name, email, phone, address, notes) VALUES (?, ?, ?, ?, ?)",
            ["Client par défaut", "", "", "", ""]
          )
          clientId = (clientResult as { insertId: number }).insertId
        }
      }

      const [countRows] = await conn.query<Array<{ count: number }>>(
        "SELECT COUNT(*) AS count FROM orders"
      )
      const orderNumber = `CMD-${String((countRows[0]?.count || 0) + 1).padStart(5, "0")}`

      const items = body.items || []
      let totalAmount = 0
      const recipeIds = items.map((item: any) => item.recipeId)
      const undefinedIds = recipeIds.filter((id: number | undefined) => id === undefined)
      if (undefinedIds.length > 0) {
        throw new Error("RECIPE_ID_UNDEFINED")
      }
      let recipePrices = new Map<number, number>()

      if (recipeIds.length > 0) {
        const placeholders = recipeIds.map(() => "?").join(", ")
        const [recipeRows] = await conn.query<Array<{ id: number; price: number }>>(
          `SELECT id, price FROM recipes WHERE id IN (${placeholders})`,
          recipeIds
        )
        recipePrices = new Map(recipeRows.map((row) => [row.id, row.price || 0]))
      }

      for (const item of items) {
        const price = recipePrices.get(item.recipeId) || 0
        totalAmount += price * item.quantity
      }

      const [result] = await conn.execute(
        "INSERT INTO orders (orderNumber, clientId, orderDate, deliveryDate, status, totalAmount, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          orderNumber,
          clientId,
          new Date(),
          body.deliveryDate ? new Date(body.deliveryDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          body.status || "pending",
          totalAmount,
          body.notes || "",
        ]
      )

      const newOrderId = (result as { insertId: number }).insertId

      for (const item of items) {
        if (item.recipeId === undefined || item.quantity === undefined) {
          throw new Error("ORDER_ITEM_UNDEFINED")
        }
        const unitPrice = recipePrices.get(item.recipeId) || 0
        await conn.execute(
          "INSERT INTO order_items (orderId, recipeId, quantity, unitPrice, subtotal) VALUES (?, ?, ?, ?, ?)",
          [newOrderId, Number(item.recipeId), Number(item.quantity) || 0, unitPrice, unitPrice * Number(item.quantity || 0)]
        )
      }

      const [clientRows] = await conn.query<Array<{ name: string }>>(
        "SELECT name FROM clients WHERE id = ?",
        [clientId]
      )
      const clientName = clientRows[0]?.name || "Client"

      await conn.execute(
        "INSERT INTO alerts (type, severity, message, details, isRead) VALUES (?, ?, ?, ?, ?)",
        ["order", "medium", "Nouvelle commande reçue", `Commande ${orderNumber} de ${clientName}`, false]
      )

      return newOrderId
    })

    const orders = await loadOrdersByIds([orderId])
    const order = orders[0]
    return NextResponse.json(order, { status: 201 })
  } catch (error: any) {
    if (error?.message === "RECIPE_ID_UNDEFINED") {
      return NextResponse.json({ error: "Recette manquante dans la commande" }, { status: 400 })
    }
    if (error?.message === "ORDER_ITEM_UNDEFINED") {
      return NextResponse.json({ error: "Quantité d'article manquante" }, { status: 400 })
    }
    console.error("Error creating order:", error)
    return NextResponse.json(
      {
        error: "Failed to create order",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    )
  }
}
