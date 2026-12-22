import { connection, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { demoCatalog } from "@/lib/demo-admin";
import { mapProduct } from "@/lib/store-server";

export async function GET() {
  await connection();
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ products: demoCatalog(), demo: true });
  }
  try {
    const db = getDb();
    const rows = await db.select().from(products).where(eq(products.active, true)).orderBy(asc(products.slug));
    return NextResponse.json({ products: rows.map(mapProduct), demo: false });
  } catch (e) {
    console.error("products error", e);
    return NextResponse.json({ error: "Could not load products. Please retry." }, { status: 500 });
  }
}
