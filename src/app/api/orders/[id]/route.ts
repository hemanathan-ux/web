import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orderItems, orders, payments, prescriptions, products } from "@/db/schema";
import { demoOrders, type DemoOrder } from "@/lib/demo-orders";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  if (!process.env.DATABASE_URL) {
    const order = demoOrders().find((o) => o.id === id || o.refNo === id);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json({ order, demo: true });
  }

  try {
    const db = getDb();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const [order] = await db.select().from(orders).where(isUuid ? eq(orders.id, id) : eq(orders.refNo, id)).limit(1);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

    const [items, rxRows, payRows, catalog] = await Promise.all([
      db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
      db.select().from(prescriptions).where(eq(prescriptions.orderId, order.id)).orderBy(desc(prescriptions.createdAt)),
      db.select().from(payments).where(eq(payments.orderId, order.id)),
      db.select().from(products),
    ]);
    const rx = rxRows[0];
    const mapped: DemoOrder = {
      id: order.id,
      refNo: order.refNo,
      createdAt: order.createdAt.toISOString(),
      fulfilment: order.fulfilment,
      status: order.status,
      address: order.address,
      pinCode: order.pinCode,
      subtotal: order.subtotal,
      gst: order.gst,
      shipping: order.shipping,
      total: order.total,
      trackingNo: order.trackingNo,
      customerName: order.customerName || "Demo customer",
      customerMobile: order.customerMobile || "",
      items: items.map((it) => {
        const p = catalog.find((c) => c.id === it.productId);
        return {
          slug: p?.slug || it.productId,
          name: p?.translations?.en?.name || "Product",
          quantity: it.quantity,
          price: it.price,
          prescriptionRequired: p?.prescriptionRequired || false,
        };
      }),
      prescription: rx ? { fileName: rx.fileName || "sample-prescription", status: rx.status, reason: rx.reason || undefined } : null,
      paymentMethod: payRows[0]?.method || "Mock payment",
      paymentStatus: payRows[0]?.status === "paid" ? "paid" : "failed",
    };
    return NextResponse.json({ order: mapped, demo: false });
  } catch (e) {
    console.error("order detail error", e);
    return NextResponse.json({ error: "Could not load order." }, { status: 500 });
  }
}
