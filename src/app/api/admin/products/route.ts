import { connection, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { demoCatalog, listResponse, previewState } from "@/lib/demo-admin";
import { DEMO_PRODUCTS, type StoreProduct } from "@/lib/store-data";
import { mapProduct } from "@/lib/store-server";

export async function GET(request: Request) {
  await connection();
  const sp = new URL(request.url).searchParams;
  const state = previewState(sp.get("state"));
  if (state === "error" || state === "empty" || state === "loading") return listResponse(sp.get("state"), [], "products");

  let items: StoreProduct[];
  if (process.env.DATABASE_URL) {
    try {
      const db = getDb();
      const rows = await db.select().from(products).orderBy(asc(products.slug));
      items = rows.map(mapProduct);
    } catch (e) {
      console.error("admin products db error", e);
      return NextResponse.json({ error: "Could not sync stock levels. Please try again." }, { status: 503 });
    }
  } else {
    items = demoCatalog();
  }
  return listResponse(null, items, "products");
}

export async function POST(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "Thailam");
    const priceRupees = Number(body.priceRupees);
    const stock = Number(body.stock);
    const packSize = String(body.packSize || "Sample pack").trim();
    const prescriptionRequired = Boolean(body.prescriptionRequired);
    if (name.length < 2 || !["Thailam", "Kashayam", "Choornam", "Unani"].includes(category) ||
        !Number.isFinite(priceRupees) || priceRupees < 0 || !Number.isInteger(stock) || stock < 0) {
      return NextResponse.json({ error: "Please enter a valid name, category, price and stock units." }, { status: 400 });
    }
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
    let slug = `${base}-sample`;
    let n = 2;
    while (demoCatalog().some((p) => p.slug === slug)) slug = `${base}-sample-${n++}`;

    const created: StoreProduct = {
      slug,
      category: category as StoreProduct["category"],
      name,
      description: "Placeholder product added in demo mode. Details to be confirmed by the hospital.",
      ingredients: "To be confirmed by hospital.",
      dosage: "Use only as directed by a qualified practitioner.",
      safety: "Consult a practitioner before use.",
      packSize,
      weightG: 200,
      price: Math.round(priceRupees * 100),
      gstRate: 500,
      stock,
      prescriptionRequired,
      image: DEMO_PRODUCTS[demoCatalog().length % DEMO_PRODUCTS.length].image,
    };

    if (process.env.DATABASE_URL) {
      const db = getDb();
      await db.insert(products).values({
        slug: created.slug,
        category: created.category,
        translations: { en: { name: created.name, description: created.description, ingredients: created.ingredients, dosage: created.dosage, safety: created.safety } },
        packSize: created.packSize,
        weightG: created.weightG,
        price: created.price,
        gstRate: created.gstRate,
        stock: created.stock,
        prescriptionRequired: created.prescriptionRequired,
        active: true,
      });
    } else {
      demoCatalog().push(created);
    }
    return NextResponse.json({ ok: true, product: created, demo: !process.env.DATABASE_URL });
  } catch (e) {
    console.error("admin product create error", e);
    return NextResponse.json({ error: "Could not save product." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const slug = String(body.slug || "");
    const priceRupees = Number(body.priceRupees);
    const stock = Number(body.stock);
    if (!slug || !Number.isFinite(priceRupees) || priceRupees < 0 || !Number.isInteger(stock) || stock < 0) {
      return NextResponse.json({ error: "Please enter a valid price and stock units." }, { status: 400 });
    }
    const price = Math.round(priceRupees * 100);
    const prescriptionRequired = body.prescriptionRequired === undefined ? undefined : Boolean(body.prescriptionRequired);
    const name = body.name ? String(body.name).trim().slice(0, 120) : undefined;

    if (process.env.DATABASE_URL) {
      const db = getDb();
      const [row] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
      if (!row) return NextResponse.json({ error: "Product not found." }, { status: 404 });
      await db.update(products).set({
        price,
        stock,
        ...(prescriptionRequired !== undefined ? { prescriptionRequired } : {}),
        ...(name ? { translations: { ...row.translations, en: { ...row.translations.en, name } } } : {}),
      }).where(eq(products.id, row.id));
      return NextResponse.json({ ok: true, demo: false });
    }

    const p = demoCatalog().find((x) => x.slug === slug);
    if (!p) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    p.price = price;
    p.stock = stock;
    if (prescriptionRequired !== undefined) p.prescriptionRequired = prescriptionRequired;
    if (name) p.name = name;
    return NextResponse.json({ ok: true, product: p, demo: true });
  } catch (e) {
    console.error("admin product update error", e);
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}
