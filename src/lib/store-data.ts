import { SEED_PRODUCTS, SEED_SHIPPING_RULES } from "@/db/seed-data";

export type StoreProduct = {
  slug: string;
  category: "Thailam" | "Kashayam" | "Choornam" | "Unani";
  name: string;
  description: string;
  ingredients: string;
  dosage: string;
  safety: string;
  packSize: string;
  weightG: number;
  price: number; // paise (placeholder)
  gstRate: number; // basis points (500 = 5%)
  stock: number;
  prescriptionRequired: boolean;
  image: string;
};

const IMAGES = [
  "/images/products/product-1.png",
  "/images/products/product-2.png",
  "/images/products/product-3.png",
  "/images/products/product-4.png",
];

// Placeholder catalog from the screen designs / demo seed. All names, details
// and prices are placeholders to be confirmed by the hospital.
export const DEMO_PRODUCTS: StoreProduct[] = SEED_PRODUCTS.map((p, i) => ({
  slug: p.slug,
  category: p.category as StoreProduct["category"],
  name: p.name,
  description: p.description,
  ingredients: p.ingredients,
  dosage: p.dosage,
  safety: p.safety,
  packSize: p.packSize,
  weightG: p.weightG,
  price: p.price,
  gstRate: p.gstRate,
  stock: p.stock,
  prescriptionRequired: p.prescriptionRequired,
  image: IMAGES[i % IMAGES.length],
}));

export const CATEGORIES = ["All", "Thailam", "Kashayam", "Choornam", "Unani"] as const;
export type Category = (typeof CATEGORIES)[number];

export function formatPaise(n: number) {
  return `₹${(n / 100).toFixed(n % 100 === 0 ? 0 : 2)}`;
}

export type ShippingRule = { pinPrefix: string; rate: number; weightLimitG: number; codAllowed: boolean };
export const DEMO_SHIPPING_RULES: ShippingRule[] = SEED_SHIPPING_RULES;

export function ruleForPin(pinCode?: string | null): ShippingRule {
  const pin = (pinCode || "").replace(/\D/g, "");
  const match = [...DEMO_SHIPPING_RULES]
    .filter((r) => r.pinPrefix !== "" && pin.startsWith(r.pinPrefix))
    .sort((a, b) => b.pinPrefix.length - a.pinPrefix.length)[0];
  return match || DEMO_SHIPPING_RULES.find((r) => r.pinPrefix === "") || DEMO_SHIPPING_RULES[0];
}

export function estimateShipping(pinCode: string | undefined | null, totalWeightG: number) {
  const rule = ruleForPin(pinCode);
  const extraUnits = totalWeightG > rule.weightLimitG ? Math.ceil((totalWeightG - rule.weightLimitG) / 500) : 0;
  return rule.rate + extraUnits * Math.round(rule.rate / 2);
}

export function checkPin(pin: string) {
  const clean = pin.replace(/\D/g, "");
  if (!/^\d{6}$/.test(clean)) {
    return { ok: false, message: "Enter a valid 6-digit PIN code." };
  }
  const rule = ruleForPin(clean);
  const region = clean.startsWith("67") ? "Kerala" : clean.startsWith("6") ? "South India" : "India";
  return {
    ok: true,
    pin: clean,
    codAllowed: rule.codAllowed,
    eta: region === "Kerala" ? "2–4 working days" : "4–7 working days",
    message: `PIN ${clean} (${region}): Delivery in ${region === "Kerala" ? "2–4" : "4–7"} working days.${rule.codAllowed ? " Cash on Delivery eligible (P1)." : ""}`,
  };
}

export type CartLine = { product: StoreProduct; quantity: number };

export function computeTotals(lines: CartLine[], fulfilment: "delivery" | "pickup", pinCode?: string | null) {
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
  const gst = lines.reduce((s, l) => s + Math.round(l.product.price * l.quantity * l.product.gstRate / 10000), 0);
  const weightG = lines.reduce((s, l) => s + l.product.weightG * l.quantity, 0);
  const shipping = fulfilment === "pickup" ? 0 : estimateShipping(pinCode, weightG);
  return { subtotal, gst, shipping, total: subtotal + gst + shipping, weightG };
}

export const PICKUP_BRANCHES = [
  { id: "edappal", name: "Edappal" },
  { id: "alathiyur", name: "Alathiyur (details to confirm)" },
] as const;
