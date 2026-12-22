"use client";

import { useState } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import {
  AdminHeader, AdminNotice, AdminTable, Drawer, Field, INPUT_CLASS,
  StateBox, StatePreviewBar, StatusChip, BTN_PRIMARY, BTN_OUTLINE, adminRequest, useAdminList,
} from "@/components/admin/admin-ui";
import { CATEGORIES, formatPaise, type StoreProduct } from "@/lib/store-data";

export function ProductsView() {
  const { items, loading, error, preview, setPreview, refresh } = useAdminList<StoreProduct>("/api/admin/products");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [editing, setEditing] = useState<StoreProduct | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [priceRupees, setPriceRupees] = useState("");
  const [stock, setStock] = useState("");
  const [draft, setDraft] = useState({ name: "", category: "Thailam", priceRupees: "", stock: "", packSize: "", prescriptionRequired: false });
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");

  const filtered = items.filter((p) =>
    (category === "All" || p.category === category) &&
    (!q.trim() || `${p.name} ${p.slug} ${p.category}`.toLowerCase().includes(q.toLowerCase().trim())),
  );

  const open = (p: StoreProduct) => { setEditing(p); setPriceRupees(String(p.price / 100)); setStock(String(p.stock)); setErr(""); };

  const saveInline = async () => {
    if (!editing) return;
    setErr(""); setNotice("");
    try {
      await adminRequest("/api/admin/products", "PATCH", { slug: editing.slug, priceRupees: Number(priceRupees), stock: Number(stock) });
      setNotice(`Product catalogue updated (${editing.name}).`);
      setEditing(null);
      refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  const saveNew = async () => {
    setErr(""); setNotice("");
    try {
      const res = await adminRequest("/api/admin/products", "POST", draft);
      setNotice(`Product ${res.product.name} added (demo placeholder).`);
      setNewOpen(false);
      setDraft({ name: "", category: "Thailam", priceRupees: "", stock: "", packSize: "", prescriptionRequired: false });
      refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  return (
    <div>
      <AdminHeader title="Products &amp; Stock" subtitle="Placeholder catalog — prices and stock are sample values. Edits are visible in the public store." actions={<StatePreviewBar value={preview} onChange={setPreview} />} />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}
      {err && <AdminNotice text={err} tone="error" onClose={() => setErr("")} />}

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className={`${INPUT_CLASS} sm:w-[240px]`} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category filter" className={`${INPUT_CLASS} sm:w-[180px]`}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>)}
        </select>
        <span className="text-[13px] text-muted">{filtered.length} items</span>
        <button type="button" onClick={() => { setNewOpen(true); setErr(""); }} className={`${BTN_PRIMARY} ml-auto`}><Plus size={16} /> Add product</button>
      </div>

      {loading ? <StateBox state="loading" label="pharmacy inventory" /> : error ? <StateBox state="error" label="stock levels" onRetry={refresh} /> : (
        <AdminTable
          items={filtered}
          emptyLabel="products matching your filter"
          columns={[
            { key: "product", label: "Product" },
            { key: "price", label: "Price" },
            { key: "stock", label: "Stock" },
            { key: "rx", label: "Prescription" },
            { key: "actions", label: "Actions" },
          ]}
          renderRow={(p) => (
            <>
              <td className="px-4 py-2"><span className="font-semibold">{p.name}</span><div className="text-[12px] text-muted">{p.packSize} • {p.category}</div></td>
              <td className="px-4 py-2">{formatPaise(p.price)}</td>
              <td className="px-4 py-2"><StatusChip status={p.stock === 0 ? "out of stock" : p.stock < 10 ? "low stock" : `${p.stock} units`} /></td>
              <td className="px-4 py-2">{p.prescriptionRequired ? "Rx required" : "Wellness"}</td>
              <td className="px-4 py-2"><button type="button" onClick={() => open(p)} className="min-h-[36px] px-3 rounded-[8px] border border-primary text-primary text-[12px] font-semibold">Edit</button></td>
            </>
          )}
          renderCard={(p) => (
            <div>
              <div className="flex items-start justify-between gap-2"><div><p className="font-semibold">{p.name}</p><p className="text-[12px] text-muted">{p.packSize} • {p.category} • {formatPaise(p.price)}</p></div><StatusChip status={p.stock === 0 ? "out of stock" : p.stock < 10 ? "low stock" : `${p.stock} units`} /></div>
              <div className="flex items-center justify-between gap-2 mt-3">
                <span className="text-[13px] text-muted">{p.prescriptionRequired ? "Rx required" : "Wellness"}</span>
                <button type="button" onClick={() => open(p)} className="min-h-[40px] px-3 rounded-[8px] border border-primary text-primary text-[13px] font-semibold">Edit</button>
              </div>
            </div>
          )}
        />
      )}

      <Drawer open={Boolean(editing)} title={`Edit ${editing?.name || ""}`} onClose={() => setEditing(null)}>
        <p className="text-[13px] text-muted mb-3">{editing?.packSize} • {editing?.category} • Placeholder product</p>
        <Field label="Price (₹)"><input type="number" min={0} step="0.01" className={INPUT_CLASS} value={priceRupees} onChange={(e) => setPriceRupees(e.target.value)} /></Field>
        <Field label="Stock units"><input type="number" min={0} step="1" className={INPUT_CLASS} value={stock} onChange={(e) => setStock(e.target.value)} /></Field>
        <div className="flex gap-2 mt-4"><button type="button" onClick={saveInline} className={BTN_PRIMARY}>Save</button><button type="button" onClick={() => setEditing(null)} className={BTN_OUTLINE}>Cancel</button></div>
      </Drawer>

      <Drawer open={newOpen} title="Add Product" onClose={() => setNewOpen(false)}>
        <Field label="Product name" required><input className={INPUT_CLASS} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Sample product name" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category" required><select className={INPUT_CLASS} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{CATEGORIES.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Pack size"><input className={INPUT_CLASS} value={draft.packSize} onChange={(e) => setDraft({ ...draft, packSize: e.target.value })} placeholder="200 ml" /></Field>
          <Field label="Price (₹)" required><input type="number" min={0} step="0.01" className={INPUT_CLASS} value={draft.priceRupees} onChange={(e) => setDraft({ ...draft, priceRupees: e.target.value })} /></Field>
          <Field label="Stock units" required><input type="number" min={0} step="1" className={INPUT_CLASS} value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} /></Field>
        </div>
        <label className="flex items-center gap-2 min-h-[44px] text-[14px] mb-3"><input type="checkbox" checked={draft.prescriptionRequired} onChange={(e) => setDraft({ ...draft, prescriptionRequired: e.target.checked })} /> Prescription required</label>
        <div className="flex gap-2"><button type="button" onClick={saveNew} className={BTN_PRIMARY}>Save Product</button><button type="button" onClick={() => setNewOpen(false)} className={BTN_OUTLINE}>Cancel</button></div>
      </Drawer>
    </div>
  );
}
