import { connection, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, prescriptions } from "@/db/schema";
import { demoOrders, type DemoOrder } from "@/lib/demo-orders";
import { listResponse, previewState } from "@/lib/demo-admin";

const NEXT_STATUS: Record<string, DemoOrder["status"]> = {
  placed: "placed",
  rx_review: "rx_review",
  packed: "packed",
  shipped: "shipped",
  delivered: "delivered",
  rejected: "rejected",
  cancelled: "cancelled",
};

export async function GET(request: Request) {
  await connection();
  const sp = new URL(request.url).searchParams;
  const state = previewState(sp.get("state"));
  if (state === "error") return listResponse(state, [], "orders");

  let items: DemoOrder[] = [];
  if (state !== "empty" && state !== "loading") {
    if (process.env.DATABASE_URL) {
      try {
        const db = getDb();
        const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
        const rxRows = await db.select().from(prescriptions).orderBy(desc(prescriptions.createdAt));
        items = rows.map((o) => {
          const rx = rxRows.find((r) => r.orderId === o.id);
          return {
            id: o.id,
            refNo: o.refNo,
            createdAt: o.createdAt.toISOString(),
            fulfilment: o.fulfilment,
            status: o.status,
            address: o.address,
            pinCode: o.pinCode,
            subtotal: o.subtotal,
            gst: o.gst,
            shipping: o.shipping,
            total: o.total,
            trackingNo: o.trackingNo,
            customerName: o.customerName || "Demo customer",
            customerMobile: o.customerMobile || "",
            items: [],
            prescription: rx ? { fileName: rx.fileName || "sample-prescription", status: rx.status, reason: rx.reason || undefined } : null,
            paymentMethod: "Mock payment",
            paymentStatus: "paid",
          };
        });
      } catch (e) {
        console.error("admin orders db error", e);
        return NextResponse.json({ error: "Could not load order queue. Retry or check connection." }, { status: 503 });
      }
    } else {
      items = demoOrders().slice().reverse();
    }
  }
  return listResponse(sp.get("state"), items, "orders");
}

export async function PATCH(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const action = String(body.action || "");
    const reason = String(body.reason || "").trim().slice(0, 500);
    const trackingNo = body.trackingNo !== undefined ? String(body.trackingNo).trim().slice(0, 100) : undefined;

    if (process.env.DATABASE_URL) {
      const db = getDb();
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      const [order] = await db.select().from(orders).where(isUuid ? eq(orders.id, id) : eq(orders.refNo, id)).limit(1);
      if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
      const [rx] = await db.select().from(prescriptions).where(eq(prescriptions.orderId, order.id)).orderBy(desc(prescriptions.createdAt)).limit(1);

      if (action === "approve_rx" || action === "reject_rx") {
        if (!rx) return NextResponse.json({ error: "No sample prescription attached to this order." }, { status: 400 });
        if (action === "reject_rx" && !reason) return NextResponse.json({ error: "A rejection reason is required." }, { status: 400 });
        await db.update(prescriptions).set({
          status: action === "approve_rx" ? "approved" : "rejected",
          reason: action === "reject_rx" ? reason : null,
        }).where(eq(prescriptions.id, rx.id));
        const newStatus = action === "approve_rx" ? (order.status === "rx_review" ? "placed" : order.status) : "rejected";
        await db.update(orders).set({ status: newStatus }).where(eq(orders.id, order.id));
      } else if (action === "update") {
        const status = NEXT_STATUS[String(body.status || "")];
        if (!status) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
        if (rx && ["packed", "shipped", "delivered"].includes(status) && rx.status !== "approved") {
          return NextResponse.json({ error: "A prescription item cannot be dispatched without pharmacist approval." }, { status: 409 });
        }
        await db.update(orders).set({ status, ...(trackingNo !== undefined ? { trackingNo: trackingNo || null } : {}) }).where(eq(orders.id, order.id));
      } else {
        return NextResponse.json({ error: "Unknown order action." }, { status: 400 });
      }
      console.log("[mock notification] order updated", order.refNo, action);
      return NextResponse.json({ ok: true, demo: false });
    }

    const order = demoOrders().find((o) => o.id === id || o.refNo === id);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

    if (action === "approve_rx" || action === "reject_rx") {
      if (!order.prescription) return NextResponse.json({ error: "No sample prescription attached to this order." }, { status: 400 });
      if (action === "reject_rx" && !reason) return NextResponse.json({ error: "A rejection reason is required." }, { status: 400 });
      order.prescription.status = action === "approve_rx" ? "approved" : "rejected";
      order.prescription.reason = action === "reject_rx" ? reason : undefined;
      order.status = action === "approve_rx" ? (order.status === "rx_review" ? "placed" : order.status) : "rejected";
      if (action === "reject_rx") order.paymentStatus = "refunded";
    } else if (action === "update") {
      const status = NEXT_STATUS[String(body.status || "")];
      if (!status) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
      const hasRx = order.items.some((it) => it.prescriptionRequired);
      if (hasRx && ["packed", "shipped", "delivered"].includes(status) && order.prescription?.status !== "approved") {
        return NextResponse.json({ error: "A prescription item cannot be dispatched without pharmacist approval." }, { status: 409 });
      }
      order.status = status;
      if (trackingNo !== undefined) order.trackingNo = trackingNo || null;
    } else {
      return NextResponse.json({ error: "Unknown order action." }, { status: 400 });
    }
    console.log("[mock notification] order updated", order.refNo, action);
    return NextResponse.json({ ok: true, order, demo: true });
  } catch (e) {
    console.error("admin order update error", e);
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }
}
