import { connection, NextResponse } from "next/server";
import { demoContentRows, previewState, type DemoContentRow } from "@/lib/demo-admin";

export async function GET(request: Request) {
  await connection();
  const state = previewState(new URL(request.url).searchParams.get("state"));
  if (state === "error") return NextResponse.json({ error: "Could not publish translations. Please retry." }, { status: 503 });
  const section = new URL(request.url).searchParams.get("section") || "all";
  const rows = state === "empty" || state === "loading" ? [] : demoContentRows();
  return NextResponse.json({
    items: rows.filter((r) => section === "all" || r.section === section),
    sections: Array.from(new Set(demoContentRows().map((r) => r.section))),
    demo: true,
    preview: state,
  });
}

export async function PATCH(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const rows = Array.isArray(body.rows) ? (body.rows as DemoContentRow[]) : [];
    if (!rows.length) return NextResponse.json({ error: "No translation keys to save." }, { status: 400 });
    const current = demoContentRows();
    for (const row of rows) {
      const item = current.find((c) => c.key === row.key);
      if (item) {
        item.en = String(row.en ?? item.en);
        item.ml = String(row.ml ?? item.ml);
        item.ta = String(row.ta ?? item.ta);
      }
    }
    return NextResponse.json({ ok: true, items: current, demo: true });
  } catch (e) {
    console.error("admin content save error", e);
    return NextResponse.json({ error: "Could not publish translations. Please retry." }, { status: 500 });
  }
}
