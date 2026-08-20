import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const restaurant = await db.restaurant.findUnique({ where: { slug: "nusa-table" }, select: { id: true } });
  if (!restaurant) return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });

  const order = await db.order.findFirst({
    where: { restaurantId: restaurant.id, orderNumber: orderId },
    select: {
      orderNumber: true,
      orderType: true,
      orderStatus: true,
      paymentStatus: true,
      total: true,
      createdAt: true,
      items: { select: { productName: true, quantity: true, notes: true } },
    },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  return NextResponse.json({
    orderNumber: order.orderNumber,
    orderType: order.orderType,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    total: order.total.toString(),
    createdAt: order.createdAt,
    items: order.items,
  }, { headers: { "Cache-Control": "no-store" } });
}
