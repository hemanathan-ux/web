import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { DEMO_PRODUCTS } from "@/lib/store-data";
import { mapProduct } from "@/lib/store-server";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!process.env.DATABASE_URL) {
    const p = DEMO_PRODUCTS.find((x) => x.slug === slug);
    if (!p) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ product: p, related: DEMO_PRODUCTS.filter((x) => x.slug !== slug).slice(0, 3), demo: true });
  }
  try {
    const db = getDb();
    const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    const row = rows[0];
    if (!row || !row.active) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    const all = await db.select().from(products);
    const product = mapProduct(row, all.findIndex((x) => x.id === row.id));
    const related = all.filter((x) => x.active && x.slug !== slug).slice(0, 3).map((x, i) => mapProduct(x, i));
    return NextResponse.json({ product, related, demo: false });
  } catch (e) {
    console.error("product detail error", e);
    return NextResponse.json({ error: "Could not load product. Please retry." }, { status: 500 });
  }
}
