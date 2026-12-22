import { connection, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";
import { demoInquiries, listResponse, previewState } from "@/lib/demo-admin";

export async function GET(request: Request) {
  await connection();
  const sp = new URL(request.url).searchParams;
  const state = previewState(sp.get("state"));
  if (state === "error") return listResponse(state, [], "inquiries");
  const status = sp.get("status") || "all";

  let items = state === "empty" || state === "loading" ? [] : demoInquiries();
  if (process.env.DATABASE_URL && state !== "empty" && state !== "loading") {
    try {
      const db = getDb();
      const rows = await db.select().from(inquiries);
      items = rows.map((r) => ({
        id: `INQ-${r.id.slice(0, 6).toUpperCase()}`,
        name: r.name,
        mobile: r.mobile,
        branch: r.branch,
        message: r.message,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      }));
    } catch (e) {
      console.error("admin inquiries db error", e);
      return NextResponse.json({ error: "Could not load inquiries." }, { status: 503 });
    }
  }
  return listResponse(sp.get("state"), items.filter((i) => status === "all" || i.status === status), "inquiries");
}

export async function PATCH(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const status = body.status === "resolved" ? "resolved" : "new";
    if (process.env.DATABASE_URL) {
      const db = getDb();
      const row = await db.select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
      if (!row[0]) {
        // Demo IDs are not UUIDs; fall back to updating by matching display prefix.
        const all = await db.select().from(inquiries);
        const match = all.find((r) => `INQ-${r.id.slice(0, 6).toUpperCase()}` === id);
        if (!match) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
        await db.update(inquiries).set({ status }).where(eq(inquiries.id, match.id));
      } else {
        await db.update(inquiries).set({ status }).where(eq(inquiries.id, id));
      }
      return NextResponse.json({ ok: true, demo: false });
    }
    const item = demoInquiries().find((i) => i.id === id);
    if (!item) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    item.status = status;
    return NextResponse.json({ ok: true, item, demo: true });
  } catch (e) {
    console.error("admin inquiry update error", e);
    return NextResponse.json({ error: "Could not update inquiry." }, { status: 500 });
  }
}
