import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, prescriptions } from "@/db/schema";
import { demoOrders } from "@/lib/demo-orders";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const fileName = body.fileName ? String(body.fileName).slice(0, 200) : "";
    if (!fileName) return NextResponse.json({ error: "Please select a sample prescription file." }, { status: 400 });

    if (!process.env.DATABASE_URL) {
      const order = demoOrders().find((o) => o.id === id || o.refNo === id);
      if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
      if (order.status !== "rejected") return NextResponse.json({ error: "Prescription re-upload is available only for rejected orders." }, { status: 400 });
      order.prescription = { fileName, status: "pending" };
      order.status = "rx_review";
      console.log("[mock notification] prescription re-uploaded", order.refNo);
      return NextResponse.json({ ok: true, order, demo: true });
    }

    const db = getDb();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const [order] = await db.select().from(orders).where(isUuid ? eq(orders.id, id) : eq(orders.refNo, id)).limit(1);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (order.status !== "rejected") return NextResponse.json({ error: "Prescription re-upload is available only for rejected orders." }, { status: 400 });

    const [rx] = await db.select().from(prescriptions).where(eq(prescriptions.orderId, order.id)).orderBy(desc(prescriptions.createdAt)).limit(1);
    if (rx) await db.update(prescriptions).set({ fileName, status: "pending", reason: null }).where(eq(prescriptions.id, rx.id));
    else await db.insert(prescriptions).values({ orderId: order.id, fileKey: `demo/sample-only/${order.id}`, fileName, status: "pending" });
    await db.update(orders).set({ status: "rx_review" }).where(eq(orders.id, order.id));
    console.log("[mock notification] prescription re-uploaded", order.refNo);
    return NextResponse.json({ ok: true, demo: false });
  } catch (e) {
    console.error("prescription reupload error", e);
    return NextResponse.json({ error: "Could not upload sample prescription." }, { status: 500 });
  }
}
