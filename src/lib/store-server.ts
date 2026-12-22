import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { DEMO_PRODUCTS, type StoreProduct } from "@/lib/store-data";
import { demoCatalog } from "@/lib/demo-admin";

export async function getServerProducts(): Promise<{ list: StoreProduct[]; demo: boolean }> {
  if (!process.env.DATABASE_URL) return { list: demoCatalog(), demo: true };
  const db = getDb();
  const rows = await db.select().from(products).where(eq(products.active, true)).orderBy(asc(products.slug));
  return { list: rows.map(mapProduct), demo: false };
}

export function mapProduct(row: typeof products.$inferSelect, index: number): StoreProduct {
  const t = row.translations?.en;
  return {
    slug: row.slug,
    category: row.category as StoreProduct["category"],
    name: t?.name || row.slug,
    description: t?.description || "Details to be confirmed by hospital.",
    ingredients: t?.ingredients || "To be confirmed by hospital.",
    dosage: t?.dosage || "Use only as directed by a qualified practitioner.",
    safety: t?.safety || "Consult a practitioner before use.",
    packSize: row.packSize,
    weightG: row.weightG,
    price: row.price,
    gstRate: row.gstRate,
    stock: row.stock,
    prescriptionRequired: row.prescriptionRequired,
    image: DEMO_PRODUCTS[index % DEMO_PRODUCTS.length]?.image || "/images/products/product-1.png",
  };
}
