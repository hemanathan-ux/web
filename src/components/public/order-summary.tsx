"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { computeTotals, formatPaise, type CartLine } from "@/lib/store-data";

export function OrderSummary({
  lines,
  fulfilment,
  pinCode,
  collapsible = false,
  fixed,
}: {
  lines: CartLine[];
  fulfilment: "delivery" | "pickup";
  pinCode?: string | null;
  collapsible?: boolean;
  fixed?: { subtotal: number; gst: number; shipping: number; total: number };
}) {
  const [open, setOpen] = useState(!collapsible);
  const computed = computeTotals(lines, fulfilment, pinCode);
  const totals = fixed || computed;
  const itemCount = lines.reduce((s, l) => s + l.quantity, 0);

  return (
    <div className="card-surface bg-surface overflow-hidden">
      {collapsible && (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="w-full min-h-[56px] px-4 flex items-center justify-between gap-3 text-left hover:bg-surface-subtle">
          <span className="font-semibold text-[15px]">Order Summary <span className="text-muted font-normal">· {itemCount} item{itemCount === 1 ? "" : "s"} · {formatPaise(totals.total)}</span></span>
          {open ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
        </button>
      )}
      {open && (
        <div className="p-4 space-y-2 text-[14px] border-t border-border/60">
          <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPaise(totals.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-muted">GST (5%)</span><span>{formatPaise(totals.gst)}</span></div>
          <div className="flex justify-between">
            <span className="text-muted">Shipping {fulfilment === "pickup" && <span className="text-[12px] text-[#1a6a50]">(pickup: ₹0)</span>}</span>
            <span>{formatPaise(totals.shipping)}</span>
          </div>
          <div className="flex justify-between font-bold text-[17px] pt-2 border-t border-border"><span>Total</span><span>{formatPaise(totals.total)}</span></div>
          <p className="text-[12px] text-muted">Prices are placeholders • Incl. GST &amp; shipping</p>
        </div>
      )}
    </div>
  );
}
