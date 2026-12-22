import { connection, NextResponse } from "next/server";
import { demoBookings } from "@/lib/demo-store";
import { demoOrders } from "@/lib/demo-orders";
import { demoCatalog, demoInquiries, previewState } from "@/lib/demo-admin";
import { istDateKey } from "@/lib/booking";

export async function GET(request: Request) {
  await connection();
  const state = previewState(new URL(request.url).searchParams.get("state"));
  if (state === "error") return NextResponse.json({ error: "Could not refresh today's metrics. Showing last synced snapshot." }, { status: 503 });

  const today = istDateKey(new Date());
  const isEmpty = state === "empty" || state === "loading";
  const bookings = isEmpty ? [] : demoBookings();
  const orders = isEmpty ? [] : demoOrders();
  const products = isEmpty ? [] : demoCatalog();
  const inquiries = isEmpty ? [] : demoInquiries();

  const todayBookings = bookings.filter((b) => istDateKey(new Date(b.startsAt)) === today && b.status !== "cancelled");
  const pendingRx = orders.filter((o) => o.prescription?.status === "pending");
  const newOrders = orders.filter((o) => o.status === "placed" || o.status === "packed");
  const lowStock = products.filter((p) => p.stock < 10);

  return NextResponse.json({
    demo: true,
    preview: state,
    today,
    items: [{
    metrics: {
      appointments: todayBookings.length,
      edappal: todayBookings.filter((b) => b.branchName === "Edappal").length,
      alathiyur: todayBookings.filter((b) => b.branchName === "Alathiyur").length,
      pendingRx: pendingRx.length,
      newOrders: newOrders.length,
      lowStock: lowStock.length,
      newInquiries: inquiries.filter((i) => i.status === "new").length,
    },
    nextPatients: todayBookings.slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 5),
    pharmacyAlerts: pendingRx.slice(0, 5),
    lowStockItems: lowStock.slice(0, 5),
    }],
  });
}
