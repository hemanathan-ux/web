"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/public/cart-provider";
import { OrderSummary } from "@/components/public/order-summary";
import { formatPaise, type CartLine, type StoreProduct } from "@/lib/store-data";

export function CartView() {
  const { items, hydrated, setQty, remove, clear, restoreSample } = useCart();
  const [catalog, setCatalog] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true); setError("");
    fetch("/api/products")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Could not load products.");
        setCatalog(j.products || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const lines: CartLine[] = items
    .map((it) => ({ product: catalog.find((p) => p.slug === it.slug), quantity: it.quantity }))
    .filter((l): l is CartLine => Boolean(l.product));

  const hasRx = lines.some((l) => l.product.prescriptionRequired);

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="max-w-[1040px] mx-auto">
        <div className="mb-6">
          <p className="text-[13px] font-semibold text-primary mb-1">Step 1 of 4: Cart</p>
          <h1 className="font-headline text-on-background">Your Cart</h1>
          <div className="h-2 rounded-full bg-surface-subtle border border-border mt-3 overflow-hidden" aria-label="Checkout progress 25%"><div className="h-full w-1/4 bg-primary" /></div>
        </div>

        <div className="p-3 rounded-[8px] bg-[#eef3ff] border border-[#cbd9f7] text-[#1a3d7a] text-[13px] mb-6 flex gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Demo mode: placeholder products, prices and mock payment only. No real order is placed and no real data is stored.</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-start">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[20px]">Items</h2>
              {lines.length > 0 && <button type="button" onClick={clear} className="min-h-[44px] px-3 text-[14px] font-semibold text-error hover:underline">Clear</button>}
            </div>

            {(!hydrated || loading) && <p className="text-[15px] text-muted py-8">Loading cart...</p>}
            {error && <div className="card-surface bg-error-container text-on-error-container p-5" role="alert"><p className="mb-3">{error}</p><Button variant="outline" onClick={load}>Retry</Button></div>}
            {hydrated && !loading && !error && lines.length === 0 && (
              <div className="card-surface bg-surface p-8 text-center space-y-4">
                <ShoppingBag size={32} className="text-primary mx-auto" aria-hidden="true" />
                <p className="font-headline text-[20px]">Your cart is empty</p>
                <p className="text-[14px] text-muted">Browse formulations in our hospital pharmacy store.</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/store" className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold">Browse Online Store</Link>
                  <Button variant="outline" onClick={restoreSample}>Restore sample items</Button>
                </div>
              </div>
            )}

            {hydrated && !loading && !error && lines.length > 0 && (
              <div className="space-y-3">
                {lines.map((l) => (
                  <div key={l.product.slug} className="card-surface bg-surface p-4 flex gap-4">
                    <div className="relative w-20 h-20 rounded-[8px] overflow-hidden border border-border bg-surface-subtle shrink-0">
                      <Image src={l.product.image} alt={l.product.name} fill sizes="80px" className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link href={`/store/${l.product.slug}`} className="font-headline text-[16px] hover:text-primary block truncate">{l.product.name}</Link>
                          <p className="text-[13px] text-muted">{l.product.packSize} • {formatPaise(l.product.price)}</p>
                          {l.product.prescriptionRequired && <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fff3e8] text-accent border border-[#f2dccb]">Prescription required</span>}
                        </div>
                        <button type="button" onClick={() => remove(l.product.slug)} className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] text-muted hover:text-error hover:bg-surface-subtle" aria-label={`Remove ${l.product.name}`}><Trash2 size={18} /></button>
                      </div>
                      <div className="flex items-center justify-between gap-3 mt-3">
                        <div className="inline-flex items-center rounded-[8px] border border-border">
                          <button type="button" onClick={() => setQty(l.product.slug, l.quantity - 1)} className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center" aria-label="Decrease quantity"><Minus size={15} /></button>
                          <span className="min-w-[32px] text-center font-semibold text-[14px]">{l.quantity}</span>
                          <button type="button" onClick={() => setQty(l.product.slug, Math.min(l.product.stock, l.quantity + 1))} disabled={l.quantity >= l.product.stock} className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center disabled:opacity-40" aria-label="Increase quantity"><Plus size={15} /></button>
                        </div>
                        <span className="font-bold text-[15px]">{formatPaise(l.product.price * l.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {hasRx && <p className="text-[13px] text-[#7a3b16] bg-[#fff3e8] border border-[#f2dccb] rounded-[8px] p-3">Your cart includes prescription-required item(s). You will upload a sample prescription at checkout.</p>}
              </div>
            )}
          </div>

          <div className="space-y-4 lg:sticky lg:top-[130px]">
            <OrderSummary lines={lines} fulfilment="delivery" pinCode="679576" collapsible />
            <p className="text-[12px] text-muted px-1">Shipping estimate for Kerala PIN 679576; final shipping is confirmed at checkout. Hospital Pickup has no shipping charge.</p>
            <Link href="/checkout" aria-disabled={lines.length === 0} className={`w-full min-h-[48px] rounded-[8px] inline-flex items-center justify-center gap-2 font-semibold ${lines.length > 0 ? "bg-primary text-on-primary hover:bg-[#124f3a]" : "bg-surface-subtle text-muted border border-border pointer-events-none"}`}>
              Continue <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
