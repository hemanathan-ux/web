"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ShoppingCart, Minus, Plus, FileText, Truck, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/public/cart-provider";
import { checkPin, formatPaise, type StoreProduct } from "@/lib/store-data";

export function ProductDetailView() {
  const { slug } = useParams<{ slug: string }>();
  const { add } = useCart();
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [related, setRelated] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState("");
  const [pin, setPin] = useState("");
  const [pinResult, setPinResult] = useState<ReturnType<typeof checkPin> | null>(null);

  useEffect(() => {
    setLoading(true); setError("");
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Product not found.");
        setProduct(j.product); setRelated(j.related || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  if (loading) return <div className="container-page py-12"><div className="max-w-[1100px] mx-auto h-[420px] card-surface bg-surface animate-pulse" /></div>;
  if (error || !product) return (
    <div className="container-page py-12 max-w-[680px] mx-auto text-center">
      <p className="font-headline text-[22px] mb-2" role="alert">{error || "Product not found."}</p>
      <Link href="/store" className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold"><ArrowLeft size={16} aria-hidden="true" /> Back to Online Store</Link>
    </div>
  );

  const out = product.stock <= 0;

  return (
    <div className="container-page py-8 lg:py-12">
      {toast && <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-[8px] bg-primary text-on-primary text-[14px] font-medium shadow-lg flex items-center gap-2" role="status"><CheckCircle2 size={16} aria-hidden="true" /> {toast}</div>}
      <Link href="/store" className="inline-flex items-center gap-2 min-h-[44px] text-[14px] font-semibold text-primary hover:underline mb-5"><ArrowLeft size={16} aria-hidden="true" /> Back to Online Store</Link>

      <div className="grid gap-8 lg:grid-cols-2 max-w-[1100px]">
        <div className="card-surface bg-surface overflow-hidden relative aspect-square border border-border">
          <Image src={product.image} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          {out && <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-error-container text-on-error-container text-[13px] font-semibold">Out of stock</span>}
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <span className={`px-3 py-1 rounded-full text-[12px] font-semibold ${product.prescriptionRequired ? "bg-[#fff3e8] text-accent border border-[#f2dccb]" : "bg-primary-container text-on-primary-container"}`}>{product.prescriptionRequired ? "Prescription required" : "Wellness"}</span>
            <span className="px-3 py-1 rounded-full text-[12px] bg-surface-subtle text-muted border border-border">{product.category} • Placeholder</span>
          </div>
          <div>
            <h1 className="font-headline text-on-background mb-2">{product.name}</h1>
            <p className="text-[15px] text-muted leading-[1.8]">{product.description}</p>
          </div>
          <div>
            <p className="font-headline text-[28px] text-on-background">{formatPaise(product.price)} <span className="text-[12px] font-normal text-muted">(placeholder price)</span></p>
            <p className="text-[14px] text-muted">Pack size: {product.packSize}</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[14px] font-semibold">Quantity</span>
            <div className="inline-flex items-center rounded-[8px] border border-border bg-surface">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || out} className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center disabled:opacity-40" aria-label="Decrease quantity"><Minus size={16} /></button>
              <span className="min-w-[36px] text-center font-semibold" aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(Math.min(10, product.stock), q + 1))} disabled={out || qty >= Math.min(10, product.stock)} className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center disabled:opacity-40" aria-label="Increase quantity"><Plus size={16} /></button>
            </div>
            <span className="text-[13px] text-muted">{out ? "Currently unavailable" : `${product.stock} in stock (sample)`}</span>
          </div>

          <Button disabled={out} onClick={() => { add(product.slug, qty); setToast(`${product.name} × ${qty} added to cart`); }} className="w-full sm:w-auto min-w-[220px]">
            <ShoppingCart size={16} aria-hidden="true" /> {out ? "Out of stock" : "Add to cart"}
          </Button>

          {product.prescriptionRequired ? (
            <div className="p-4 rounded-[10px] bg-[#fff3e8] border border-[#f2dccb] text-[#7a3b16] text-[14px] flex gap-2">
              <FileText size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong>Prescription required.</strong> You can upload a sample prescription file at checkout. Prescription items are never dispatched without pharmacist approval.</span>
            </div>
          ) : (
            <div className="p-4 rounded-[10px] bg-primary-container/25 border border-[#b7dfc9] text-[14px]">Wellness item. Formulations marked <strong>Prescription required</strong> need a sample prescription uploaded at checkout.</div>
          )}

          <div className="card-surface bg-surface-subtle p-4">
            <p className="text-[14px] font-semibold flex items-center gap-2 mb-2"><Truck size={16} className="text-primary" aria-hidden="true" /> Delivery check</p>
            <div className="flex gap-2">
              <input inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="Enter 6-digit PIN" className="flex-1 min-h-[48px] px-3 rounded-[8px] border border-border bg-surface" aria-label="PIN code" />
              <Button variant="outline" onClick={() => setPinResult(checkPin(pin))}>Check</Button>
            </div>
            {pinResult && <p className={`text-[13px] mt-2 ${pinResult.ok ? "text-[#1a6a50]" : "text-error"}`}>{pinResult.message}</p>}
            <p className="text-[12px] text-muted mt-2">Dispatched from Edappal pharmacy in 1–2 working days (placeholder estimate).</p>
          </div>
        </div>
      </div>

      <section className="max-w-[1100px] mt-10">
        <h2 className="font-headline text-[22px] mb-4">Details &amp; Safety</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Key Ingredients", product.ingredients],
            ["Usage / Dosage", product.dosage],
            ["Safety Notes", product.safety],
          ].map(([heading, body]) => (
            <div key={heading} className="card-surface bg-surface p-5">
              <h3 className="font-headline text-[17px] mb-2">{heading}</h3>
              <p className="text-[14px] text-muted leading-[1.8]">{body}</p>
            </div>
          ))}
        </div>
        <div className="p-3 rounded-[8px] bg-[#fffaf5] border border-[#f0dfcf] text-[13px] text-[#6a3d1f] mt-4 flex gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Placeholder content — confirm ingredients, dosage, safety and advertising compliance with the hospital and a legal adviser before launch.</span>
        </div>
      </section>

      {related.length > 0 && (
        <section className="max-w-[1100px] mt-10">
          <h2 className="font-headline text-[22px] mb-4">Related Products</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <div key={r.slug} className="card-surface bg-surface p-4 flex flex-col gap-2">
                <Link href={`/store/${r.slug}`} className="font-headline text-[17px] hover:text-primary">{r.name}</Link>
                <p className="text-[13px] text-muted">{r.packSize} • {formatPaise(r.price)} (placeholder)</p>
                <Button disabled={r.stock <= 0} variant="outline" onClick={() => { add(r.slug, 1); setToast(`${r.name} added to cart`); }} className="mt-auto w-full">
                  <ShoppingCart size={15} aria-hidden="true" /> {r.stock <= 0 ? "Out of stock" : "Add to cart"}
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
