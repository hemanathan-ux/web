"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, ShoppingCart, AlertCircle, X, CheckCircle2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/public/cart-provider";
import { CATEGORIES, formatPaise, type Category, type StoreProduct } from "@/lib/store-data";

type Sort = "featured" | "price-asc" | "price-desc" | "name-asc";

export function StoreView() {
  const { add } = useCart();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [sort, setSort] = useState<Sort>("featured");
  const [dispensing, setDispensing] = useState<"all" | "wellness" | "rx">("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [toast, setToast] = useState("");

  const load = useCallback(() => {
    setLoading(true); setError("");
    fetch("/api/products")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Could not load products.");
        setProducts(j.products || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (dispensing === "wellness" && p.prescriptionRequired) return false;
      if (dispensing === "rx" && !p.prescriptionRequired) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (q && !`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "name-asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, query, category, dispensing, inStockOnly, sort]);

  function resetFilters() {
    setQuery(""); setCategory("All"); setDispensing("all"); setInStockOnly(false); setSort("featured");
  }

  return (
    <div>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14">
          <p className="text-[14px] font-semibold text-primary mb-2">Hospital Pharmacy &amp; Wellness Store</p>
          <h1 className="font-headline text-on-background mb-3">Online Store</h1>
          <p className="text-[16px] text-muted max-w-[760px] leading-[1.8]">Placeholder catalog shown. All formulations, pack sizes and prices are sample values to be confirmed by the hospital. Use products only as directed by a qualified practitioner.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page">
          <div className="p-3 rounded-[8px] bg-[#eef3ff] border border-[#cbd9f7] text-[#1a3d7a] text-[13px] mb-6 flex gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
            <span>Demo mode: placeholder products and prices only. Prescription-required items need a <strong>sample</strong> prescription file at checkout; do not upload real medical documents.</span>
          </div>

          {/* Search + filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <label className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <span className="sr-only">Search products</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="w-full min-h-[48px] pl-10 pr-3 rounded-[8px] border border-border bg-surface" />
            </label>
            <button type="button" onClick={() => setFiltersOpen(true)} className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 rounded-[8px] border border-border bg-surface font-semibold text-[14px] hover:border-primary/40">
              <SlidersHorizontal size={16} aria-hidden="true" /> Filters
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-5" role="tablist" aria-label="Product categories">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={`min-h-[44px] px-4 rounded-full border text-[14px] font-semibold whitespace-nowrap ${category === c ? "bg-primary text-on-primary border-primary" : "bg-surface text-on-background border-border hover:border-primary/40"}`}>{c}</button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-[13px] text-muted">{loading ? "Loading products..." : `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"}`}</p>
            <label className="inline-flex items-center gap-2 text-[13px] text-muted">
              Sort:
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-[44px] px-3 rounded-[8px] border border-border bg-surface text-on-background font-medium">
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </label>
          </div>

          {toast && <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-[8px] bg-primary text-on-primary text-[14px] font-medium shadow-lg flex items-center gap-2" role="status"><CheckCircle2 size={16} aria-hidden="true" /> {toast}</div>}

          {loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="card-surface bg-surface h-[360px] animate-pulse" />)}</div>}
          {error && <div className="card-surface bg-error-container text-on-error-container p-6 text-center" role="alert"><p className="font-semibold mb-2">{error}</p><Button variant="outline" onClick={load}>Retry</Button></div>}
          {!loading && !error && filtered.length === 0 && (
            <div className="card-surface bg-surface-subtle p-10 text-center">
              <p className="font-headline text-[20px] mb-1">No matching products</p>
              <p className="text-[14px] text-muted mb-4">Try clearing your search or resetting filters.</p>
              <Button variant="outline" onClick={resetFilters}>Reset filters</Button>
            </div>
          )}
          {!loading && !error && filtered.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((p) => {
                const out = p.stock <= 0;
                return (
                  <article key={p.slug} className="card-surface bg-surface overflow-hidden flex flex-col">
                    <Link href={`/store/${p.slug}`} className="block relative aspect-square border-b border-border bg-surface-subtle">
                      <Image src={p.image} alt={p.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover" />
                      {out && <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-[12px] font-semibold">Out of stock</span>}
                    </Link>
                    <div className="p-4 flex flex-col flex-1 gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${p.prescriptionRequired ? "bg-[#fff3e8] text-accent border border-[#f2dccb]" : "bg-primary-container text-on-primary-container"}`}>
                          {p.prescriptionRequired ? "Prescription required" : "Wellness"}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[12px] bg-surface-subtle text-muted border border-border">{p.category}</span>
                      </div>
                      <Link href={`/store/${p.slug}`} className="font-headline text-[17px] text-on-background hover:text-primary leading-snug">{p.name}</Link>
                      <p className="text-[13px] text-muted">{p.packSize}</p>
                      <p className="text-[18px] font-bold text-on-background mt-auto">{formatPaise(p.price)} <span className="text-[11px] font-normal text-muted">(placeholder)</span></p>
                      <Button disabled={out} onClick={() => { add(p.slug, 1); setToast(`${p.name} added to cart`); }} className="w-full">
                        <ShoppingCart size={16} aria-hidden="true" /> {out ? "Out of stock" : "Add to cart"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="p-4 rounded-[10px] bg-[#fffaf5] border border-[#f0dfcf] text-[13px] text-[#6a3d1f] mt-8 flex gap-2">
            <FileText size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
            <span>Items marked <strong>Prescription required</strong> need a valid doctor&apos;s prescription before dispatch. Review required for medicine sales and advertising claims before launch.</span>
          </div>
        </div>
      </section>

      {/* Filters panel */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label="Product filters">
          <div className="bg-surface w-full sm:max-w-[440px] rounded-t-[12px] sm:rounded-[12px] p-5 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[20px]">Filters</h2>
              <button type="button" onClick={() => setFiltersOpen(false)} className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] hover:bg-surface-subtle" aria-label="Close filters"><X size={20} /></button>
            </div>
            <fieldset>
              <legend className="text-[14px] font-semibold mb-2">Dispensing type</legend>
              <div className="flex flex-wrap gap-2">
                {([["all", "All"], ["wellness", "Wellness"], ["rx", "Prescription required"]] as const).map(([v, label]) => (
                  <button key={v} type="button" onClick={() => setDispensing(v)} aria-pressed={dispensing === v} className={`min-h-[44px] px-4 rounded-full border text-[14px] font-semibold ${dispensing === v ? "bg-primary text-on-primary border-primary" : "bg-surface border-border"}`}>{label}</button>
                ))}
              </div>
            </fieldset>
            <label className="flex items-center gap-3 text-[14px] font-medium">
              <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-5 w-5 accent-[#155E45]" /> In stock only
            </label>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={resetFilters} className="flex-1">Reset</Button>
              <Button onClick={() => setFiltersOpen(false)} className="flex-1">Apply</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
