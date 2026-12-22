"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Inbox, Loader2, RefreshCw, X } from "lucide-react";

export function AdminHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
      <div className="min-w-0">
        <h1 className="font-headline text-[26px] sm:text-[30px] leading-tight">{title}</h1>
        {subtitle && <p className="text-[14px] text-muted mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AdminNotice({ text, onClose, tone = "success" }: { text: string; onClose?: () => void; tone?: "success" | "error" }) {
  return (
    <div role="status" className={`mb-4 flex items-center justify-between gap-3 rounded-[8px] border px-4 py-3 text-[14px] ${tone === "error" ? "bg-error-container/60 border-error/40 text-error" : "bg-leaf-tint border-leaf/40 text-primary"}`}>
      <span className="flex items-center gap-2 min-w-0">
        {tone === "error" ? <AlertCircle size={18} aria-hidden="true" /> : <CheckCircle2 size={18} aria-hidden="true" />}
        <span>{text}</span>
      </span>
      {onClose && <button type="button" onClick={onClose} className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[8px]" aria-label="Dismiss"><X size={16} /></button>}
    </div>
  );
}

export function StateBox({ state, label, onRetry }: { state: "loading" | "empty" | "error"; label: string; onRetry?: () => void }) {
  return (
    <div className="card-surface bg-white p-8 text-center" role={state === "error" ? "alert" : "status"}>
      {state === "loading" ? <Loader2 size={28} className="text-primary mx-auto mb-3 animate-spin" aria-hidden="true" /> :
       state === "error" ? <AlertCircle size={28} className="text-error mx-auto mb-3" aria-hidden="true" /> :
       <Inbox size={28} className="text-muted mx-auto mb-3" aria-hidden="true" />}
      <p className="font-semibold text-[16px]">
        {state === "loading" ? `Loading ${label}...` : state === "error" ? `Could not load ${label}.` : `No ${label} found`}
      </p>
      <p className="text-[13px] text-muted mt-1">
        {state === "loading" ? "Please wait." : state === "error" ? "Retry or check your connection." : "Try a different filter, or add a new entry."}
      </p>
      {onRetry && <button type="button" onClick={onRetry} className="mt-4 min-h-[44px] inline-flex items-center gap-2 px-4 rounded-[8px] border border-primary text-primary font-semibold text-[14px]"><RefreshCw size={16} /> Retry</button>}
    </div>
  );
}

// Preview control matching the design screens' "Data / Load / Empty / Err" state switcher.
export function StatePreviewBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const options = [
    { id: "normal", label: "Data" },
    { id: "loading", label: "Load" },
    { id: "empty", label: "Empty" },
    { id: "error", label: "Err" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
      <span>Preview state:</span>
      <div className="inline-flex rounded-[8px] border border-border bg-white p-0.5">
        {options.map((o) => (
          <button key={o.id} type="button" onClick={() => onChange(o.id)} className={`min-h-[32px] px-2.5 rounded-[6px] font-medium ${value === o.id ? "bg-primary text-white" : "hover:bg-surface-subtle"}`}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

export function StatusChip({ status }: { status: string }) {
  const s = status.toLowerCase();
  let cls = "bg-surface-subtle text-muted border-border";
  if (["confirmed", "approved", "active", "delivered", "resolved", "paid"].includes(s)) cls = "bg-leaf-tint text-primary border-leaf/30";
  else if (["pending", "rx_review", "new", "placed"].includes(s)) cls = "bg-[#fff3e8] text-accent border-[#f2dccb]";
  else if (["rejected", "cancelled", "inactive", "failed", "refunded", "out of stock"].includes(s)) cls = "bg-error-container text-error border-error/30";
  else if (["packed", "shipped", "completed", "video"].includes(s)) cls = "bg-info-container text-info border-info/30";
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[12px] font-semibold capitalize whitespace-nowrap ${cls}`}>{status.replace(/_/g, " ")}</span>;
}

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-4 text-[13px] text-muted">
      <span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}</span>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[8px] border border-border bg-white disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={16} /></button>
        <span>Page {page} of {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[8px] border border-border bg-white disabled:opacity-40" aria-label="Next page"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}

export function AdminTable<T>({
  items, columns, renderRow, renderCard, pageSize = 8, emptyLabel = "items",
}: {
  items: T[];
  columns: { key: string; label: string; className?: string }[];
  renderRow: (item: T) => React.ReactNode;
  renderCard: (item: T) => React.ReactNode;
  pageSize?: number;
  emptyLabel?: string;
}) {
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [items.length]);
  const slice = items.slice((page - 1) * pageSize, page * pageSize);
  return (
    <div>
      {slice.length === 0 ? <StateBox state="empty" label={emptyLabel} /> : (
        <>
          {/* Desktop table: 64px rows, no clipped columns, horizontal scroll if needed */}
          <div className="hidden md:block card-surface bg-white overflow-x-auto">
            <table className="w-full text-[14px] border-collapse">
              <thead>
                <tr className="border-b border-border text-left text-[12px] uppercase tracking-wide text-muted bg-surface-subtle">
                  {columns.map((c) => <th key={c.key} className={`px-4 py-3 font-semibold whitespace-nowrap ${c.className || ""}`}>{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {slice.map((item, i) => <tr key={i} className="border-b border-border last:border-0 h-[64px]">{renderRow(item)}</tr>)}
              </tbody>
            </table>
          </div>
          {/* Mobile cards */}
          <div className="md:hidden grid gap-3">{slice.map((item, i) => <div key={i} className="card-surface bg-white p-4">{renderCard(item)}</div>)}</div>
          <Pagination page={page} pageSize={pageSize} total={items.length} onPage={setPage} />
        </>
      )}
    </div>
  );
}

export function Drawer({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Close drawer" />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative w-full sm:max-w-[460px] bg-white h-full overflow-y-auto shadow-xl flex flex-col">
        <div className="sticky top-0 bg-white border-b border-border px-5 py-4 flex items-center justify-between gap-3">
          <h2 className="font-headline text-[20px]">{title}</h2>
          <button type="button" onClick={onClose} className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] hover:bg-surface-subtle" aria-label="Close"><X size={20} /></button>
        </div>
        <div className="p-5 flex-1">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel, destructive, onConfirm, onCancel }: {
  open: boolean; title: string; message: string; confirmLabel: string; destructive?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/40" onClick={onCancel} aria-label="Cancel" />
      <div role="alertdialog" aria-modal="true" aria-label={title} className="relative w-full max-w-[440px] card-surface bg-white p-5 shadow-xl">
        <h2 className="font-headline text-[20px]">{title}</h2>
        <p className="text-[14px] text-muted mt-2">{message}</p>
        <div className="flex flex-wrap justify-end gap-2 mt-5">
          <button type="button" onClick={onCancel} className="min-h-[44px] px-4 rounded-[8px] border border-border font-semibold text-[14px]">Keep</button>
          <button type="button" onClick={onConfirm} className={`min-h-[44px] px-4 rounded-[8px] font-semibold text-[14px] ${destructive ? "bg-error text-white" : "bg-primary text-white"}`}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return <label className="block mb-3"><span className="block text-[13px] font-semibold mb-1">{label}{required && <span className="text-error"> *</span>}</span>{children}</label>;
}

export const INPUT_CLASS = "w-full min-h-[44px] rounded-[8px] border border-border bg-white px-3 text-[14px]";
export const BTN_PRIMARY = "min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-[8px] bg-primary text-white font-semibold text-[14px] hover:opacity-95 disabled:opacity-50";
export const BTN_OUTLINE = "min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-[8px] border border-primary text-primary font-semibold text-[14px] hover:bg-surface-subtle disabled:opacity-50";
export const BTN_DANGER = "min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-[8px] border border-error text-error font-semibold text-[14px] hover:bg-error-container/40";

export function useAdminList<T>(url: string) {
  const [items, setItems] = useState<T[]>([]);
  const [extra, setExtra] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("normal");
  const [nonce, setNonce] = useState(0);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const sep = url.includes("?") ? "&" : "?";
    fetch(`${url}${sep}state=${preview}`, { cache: "no-store" })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Could not load data.");
        if (alive) {
          setItems(Array.isArray(data.items) ? data.items : []);
          const { items: _items, ...rest } = data;
          setExtra(rest);
        }
      })
      .catch((e) => { if (alive) setError(e.message || "Could not load data."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [url, preview, nonce]);

  return { items, extra, loading: loading || preview === "loading", error, preview, setPreview, refresh };
}

export async function adminRequest(url: string, method: "POST" | "PATCH" | "DELETE", body?: unknown) {
  const r = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Action failed. Please retry.");
  return data;
}
