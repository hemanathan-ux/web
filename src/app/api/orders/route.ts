import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { branches, orderItems, orders, patients, payments, prescriptions, products, users } from "@/db/schema";
import { isValidMobile, normalizeMobile } from "@/lib/booking";
import { demoOrderRef, demoOrders, type DemoOrder } from "@/lib/demo-orders";
import { computeTotals, PICKUP_BRANCHES, type CartLine } from "@/lib/store-data";
import { getServerProducts } from "@/lib/store-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const itemsIn: { slug?: string; quantity?: number }[] = Array.isArray(body.items) ? body.items : [];
    const fulfilment = body.fulfilment === "pickup" ? "pickup" as const : "delivery" as const;
    const pickupBranch = String(body.pickupBranch || "");
    const customerName = String(body.customerName || "").trim();
    const customerMobile = normalizeMobile(String(body.customerMobile || ""));
    const address = String(body.address || "").trim();
    const pinCode = String(body.pinCode || "").replace(/\D/g, "");
    const prescriptionFileName = body.prescriptionFileName ? String(body.prescriptionFileName).slice(0, 200) : null;
    const paymentMethod = ["upi", "card", "netbanking"].includes(body.paymentMethod) ? String(body.paymentMethod) : "upi";

    if (itemsIn.length === 0) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    if (customerName.length < 2 || !isValidMobile(customerMobile)) {
      return NextResponse.json({ error: "Please enter a valid name and 10-digit mobile number." }, { status: 400 });
    }
    if (fulfilment === "delivery" && (address.length < 5 || !/^\d{6}$/.test(pinCode))) {
      return NextResponse.json({ error: "Please enter a delivery address and valid 6-digit PIN code." }, { status: 400 });
    }
    if (fulfilment === "pickup" && !PICKUP_BRANCHES.some((b) => b.id === pickupBranch)) {
      return NextResponse.json({ error: "Please choose a pickup branch." }, { status: 400 });
    }

    // Demo payment failure toggle: no order is created and the cart stays intact.
    if (body.simulateFailure) {
      return NextResponse.json({ error: "Payment failed (demo simulation). No amount was deducted. Your cart is preserved — please retry." }, { status: 402 });
    }

    const { list, demo } = await getServerProducts();
    const lines: CartLine[] = [];
    for (const item of itemsIn) {
      const qty = Number(item.quantity);
      const p = list.find((x) => x.slug === item.slug);
      if (!p) return NextResponse.json({ error: "One of the items is no longer available." }, { status: 409 });
      if (p.stock <= 0) return NextResponse.json({ error: `${p.name} is out of stock and cannot be ordered.` }, { status: 409 });
      if (!Number.isInteger(qty) || qty < 1 || qty > 10) return NextResponse.json({ error: "Invalid quantity." }, { status: 400 });
      if (qty > p.stock) return NextResponse.json({ error: `Only ${p.stock} left for ${p.name}. Please adjust the quantity.` }, { status: 409 });
      lines.push({ product: p, quantity: qty });
    }

    const hasRx = lines.some((l) => l.product.prescriptionRequired);
    if (hasRx && !prescriptionFileName) {
      return NextResponse.json({ error: "A sample prescription file is required for prescription-required items." }, { status: 400 });
    }

    const totals = computeTotals(lines, fulfilment, fulfilment === "delivery" ? pinCode : null);
    const status: DemoOrder["status"] = hasRx ? "rx_review" : fulfilment === "pickup" ? "packed" : "placed";
    const methodLabel = paymentMethod === "card" ? "Card (mock)" : paymentMethod === "netbanking" ? "Net Banking (mock)" : "UPI (mock)";

    if (demo) {
      const order: DemoOrder = {
        id: `demo-order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        refNo: demoOrderRef(),
        createdAt: new Date().toISOString(),
        fulfilment,
        pickupBranch: fulfilment === "pickup" ? PICKUP_BRANCHES.find((b) => b.id === pickupBranch)?.name : null,
        status,
        address: fulfilment === "delivery" ? address : null,
        pinCode: fulfilment === "delivery" ? pinCode : null,
        subtotal: totals.subtotal,
        gst: totals.gst,
        shipping: totals.shipping,
        total: totals.total,
        trackingNo: null,
        customerName,
        customerMobile,
        items: lines.map((l) => ({
          slug: l.product.slug,
          name: l.product.name,
          quantity: l.quantity,
          price: l.product.price,
          prescriptionRequired: l.product.prescriptionRequired,
        })),
        prescription: hasRx ? { fileName: prescriptionFileName!, status: "pending" } : null,
        paymentMethod: methodLabel,
        paymentStatus: "paid",
      };
      demoOrders().push(order);
      console.log("[mock notification] order confirmed", order.refNo);
      return NextResponse.json({ ok: true, order, demo: true });
    }

    const db = getDb();
    const order = await db.transaction(async (tx) => {
      let user = (await tx.select().from(users).where(eq(users.mobile, customerMobile)).limit(1))[0];
      if (!user) [user] = await tx.insert(users).values({ mobile: customerMobile, role: "patient", active: true }).returning();
      let patient = (await tx.select().from(patients).where(eq(patients.userId, user.id)).limit(1))[0];
      if (!patient) [patient] = await tx.insert(patients).values({ userId: user.id, name: customerName, consentAt: new Date() }).returning();

      const pickupBranchName = PICKUP_BRANCHES.find((b) => b.id === pickupBranch)?.name.split(" (")[0] || "";
      const [branchRow] = pickupBranchName
        ? await tx.select().from(branches).where(eq(branches.name, pickupBranchName)).limit(1)
        : [undefined];

      const [created] = await tx.insert(orders).values({
        refNo: `BAMO-${Math.floor(1000 + Math.random() * 9000)}`,
        patientId: patient.id,
        fulfilment,
        pickupBranchId: branchRow?.id || null,
        status,
        address: fulfilment === "delivery" ? address : null,
        pinCode: fulfilment === "delivery" ? pinCode : null,
        subtotal: totals.subtotal,
        gst: totals.gst,
        shipping: totals.shipping,
        total: totals.total,
        customerName,
        customerMobile,
      }).returning();

      const catalogRows = await tx.select().from(products);
      for (const line of lines) {
        const row = catalogRows.find((r) => r.slug === line.product.slug);
        if (row) await tx.insert(orderItems).values({ orderId: created.id, productId: row.id, quantity: line.quantity, price: line.product.price });
      }
      if (hasRx && prescriptionFileName) {
        await tx.insert(prescriptions).values({ orderId: created.id, fileKey: `demo/sample-only/${created.id}`, fileName: prescriptionFileName, status: "pending" });
      }
      await tx.insert(payments).values({ orderId: created.id, method: methodLabel, gatewayRef: `MOCK-${created.id.slice(0, 8)}`, status: "paid", amount: totals.total });
      return created;
    });

    // Map back to the shared order shape for the confirmation/tracking screens.
    const mapped: DemoOrder = {
      id: order.id,
      refNo: order.refNo,
      createdAt: order.createdAt.toISOString(),
      fulfilment: order.fulfilment,
      pickupBranch: fulfilment === "pickup" ? PICKUP_BRANCHES.find((b) => b.id === pickupBranch)?.name : null,
      status: order.status,
      address: order.address,
      pinCode: order.pinCode,
      subtotal: order.subtotal,
      gst: order.gst,
      shipping: order.shipping,
      total: order.total,
      trackingNo: order.trackingNo,
      customerName: order.customerName || customerName,
      customerMobile: order.customerMobile || customerMobile,
      items: lines.map((l) => ({ slug: l.product.slug, name: l.product.name, quantity: l.quantity, price: l.product.price, prescriptionRequired: l.product.prescriptionRequired })),
      prescription: hasRx ? { fileName: prescriptionFileName!, status: "pending" } : null,
      paymentMethod,
      paymentStatus: "paid",
    };
    console.log("[mock notification] order confirmed", mapped.refNo);
    return NextResponse.json({ ok: true, order: mapped, demo: false });
  } catch (e) {
    console.error("orders error", e);
    return NextResponse.json({ error: "Could not place order. Your cart is preserved — please retry." }, { status: 500 });
  }
}
