"use client";

import { useState } from "react";
import { FileText, MoreHorizontal, Truck } from "lucide-react";
import {
  AdminHeader, AdminNotice, AdminTable, ConfirmDialog, Drawer, Field, INPUT_CLASS,
  StateBox, StatePreviewBar, StatusChip, BTN_PRIMARY, BTN_OUTLINE, BTN_DANGER, adminRequest, useAdminList,
} from "@/components/admin/admin-ui";
import { formatPaise } from "@/lib/store-data";
import type { DemoOrder } from "@/lib/demo-orders";

const fmtDate = (s: string) => new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function OrdersView() {
  const { items, loading, error, preview, setPreview, refresh } = useAdminList<DemoOrder>("/api/admin/orders");
  const [selected, setSelected] = useState<DemoOrder | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("placed");
  const [trackingNo, setTrackingNo] = useState("");
  const [confirmReject, setConfirmReject] = useState(false);
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");

  const openOrder = (o: DemoOrder) => {
    setSelected(o);
    setReason("");
    setStatus(o.status);
    setTrackingNo(o.trackingNo || "");
    setErr("");
    setMobileOpen(true);
  };

  const patch = async (id: string, payload: Record<string, unknown>, ok: string) => {
    setErr(""); setNotice("");
    try {
      const res = await adminRequest("/api/admin/orders", "PATCH", { id, ...payload });
      setNotice(ok);
      setConfirmReject(false);
      if (res.order) { setSelected(res.order); setStatus(res.order.status); setTrackingNo(res.order.trackingNo || ""); }
      refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  const rxLabel = (o: DemoOrder) => !o.prescription ? "Not required" : o.prescription.status === "pending" ? "Pending review" : o.prescription.status;

  return (
    <div>
      <AdminHeader title="Orders &amp; Prescriptions" subtitle="Demo mode — sample orders only. Prescription items cannot be dispatched without approval." actions={<StatePreviewBar value={preview} onChange={setPreview} />} />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}
      {err && <AdminNotice text={err} tone="error" onClose={() => setErr("")} />}

      {loading ? <StateBox state="loading" label="pharmacy orders and prescription queue" /> : error ? <StateBox state="error" label="order queue" onRetry={refresh} /> : (
        <div className="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
          <AdminTable
            items={items}
            emptyLabel="orders awaiting review"
            columns={[
              { key: "id", label: "Order ID" },
              { key: "customer", label: "Customer" },
              { key: "rx", label: "Rx Status" },
              { key: "fulfil", label: "Fulfillment" },
              { key: "review", label: "Review" },
            ]}
            renderRow={(o) => (
              <>
                <td className="px-4 py-2 font-semibold text-primary">{o.refNo}<div className="text-[12px] text-muted font-normal">{fmtDate(o.createdAt)}</div></td>
                <td className="px-4 py-2">{o.customerName}<div className="text-[12px] text-muted">{formatPaise(o.total)} • {o.paymentMethod}</div></td>
                <td className="px-4 py-2"><StatusChip status={rxLabel(o)} /></td>
                <td className="px-4 py-2 capitalize">{o.fulfilment}<div className="text-[12px] text-muted">{o.pinCode ? `PIN ${o.pinCode}` : o.pickupBranch || "Pickup"}</div></td>
                <td className="px-4 py-2"><button type="button" onClick={() => openOrder(o)} className="min-h-[36px] px-3 rounded-[8px] border border-primary text-primary text-[12px] font-semibold">Inspect</button></td>
              </>
            )}
            renderCard={(o) => (
              <div>
                <div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-primary">{o.refNo} • {formatPaise(o.total)}</p><p className="text-[13px] text-muted">{o.customerName} • {o.paymentMethod}</p></div><StatusChip status={o.status} /></div>
                <div className="flex flex-wrap items-center gap-2 mt-2"><StatusChip status={rxLabel(o)} /><span className="text-[12px] text-muted capitalize">{o.fulfilment} {o.pinCode ? `• PIN ${o.pinCode}` : ""}</span></div>
                <button type="button" onClick={() => openOrder(o)} className="mt-3 min-h-[44px] px-4 rounded-[8px] border border-primary text-primary font-semibold text-[13px]">Inspect order</button>
              </div>
            )}
          />

          {selected && items.length > 0 && (
            <aside className="hidden xl:block card-surface bg-white p-4 sticky top-4">
              <OrderPanel
                o={selected} reason={reason} setReason={setReason} status={status} setStatus={setStatus} trackingNo={trackingNo} setTrackingNo={setTrackingNo}
                onApprove={() => patch(selected.id, { action: "approve_rx" }, "Sample prescription approved.")}
                onReject={() => setConfirmReject(true)}
                onDispatch={() => patch(selected.id, { action: "update", status, trackingNo }, "Order updated.")}
              />
            </aside>
          )}
        </div>
      )}

      <Drawer open={mobileOpen && Boolean(selected)} title={`Order ${selected?.refNo || ""}`} onClose={() => setMobileOpen(false)}>
        {selected && <OrderPanel
          o={selected} reason={reason} setReason={setReason} status={status} setStatus={setStatus} trackingNo={trackingNo} setTrackingNo={setTrackingNo}
          onApprove={() => patch(selected.id, { action: "approve_rx" }, "Sample prescription approved.")}
          onReject={() => setConfirmReject(true)}
          onDispatch={() => patch(selected.id, { action: "update", status, trackingNo }, "Order updated.")}
        />}
      </Drawer>

      <ConfirmDialog
        open={confirmReject} title="Reject prescription &amp; refund?" message={`Reject the sample prescription for ${selected?.refNo} and issue a mock refund? The customer can re-upload a sample file.`}
        confirmLabel="Yes, Reject" destructive onCancel={() => setConfirmReject(false)}
        onConfirm={() => selected && patch(selected.id, { action: "reject_rx", reason }, "Prescription rejected; mock refund issued.")}
      />
    </div>
  );
}

function OrderPanel({ o, reason, setReason, status, setStatus, trackingNo, setTrackingNo, onApprove, onReject, onDispatch }: {
  o: DemoOrder; reason: string; setReason: (v: string) => void; status: string; setStatus: (v: string) => void;
  trackingNo: string; setTrackingNo: (v: string) => void; onApprove: () => void; onReject: () => void; onDispatch: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div><h2 className="font-headline text-[18px]">{o.refNo}</h2><p className="text-[13px] text-muted">{o.customerName} • {o.paymentMethod} • {formatPaise(o.total)}</p></div>
        <StatusChip status={o.status} />
      </div>
      <p className="text-[13px] text-muted capitalize">{o.fulfilment} • {o.pinCode ? `PIN ${o.pinCode}` : o.pickupBranch || "Pickup"} • {fmtDate(o.createdAt)}</p>
      {o.items.length > 0 && <div className="rounded-[8px] bg-surface-subtle p-3 text-[13px]">{o.items.map((it) => `${it.quantity} × ${it.name}${it.prescriptionRequired ? " (Rx)" : ""}`).join(", ")}</div>}

      {o.prescription ? (
        <div className="rounded-[8px] border border-border p-3">
          <p className="font-semibold text-[14px] flex items-center gap-2"><FileText size={16} /> {o.prescription.fileName}</p>
          <p className="text-[12px] text-muted mt-0.5">Sample file only • Uploaded {fmtDate(o.createdAt)} • <span className="capitalize font-semibold">{o.prescription.status}</span></p>
          {o.prescription.reason && <p className="text-[13px] text-error mt-1">Rejection reason: {o.prescription.reason}</p>}
          {o.prescription.status === "pending" && (
            <>
              <Field label="Rejection reason (required if rejecting)"><textarea className={INPUT_CLASS} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Sample reason only" /></Field>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={onApprove} className={BTN_PRIMARY}>Approve Rx</button>
                <button type="button" onClick={onReject} className={BTN_DANGER}>Reject &amp; Refund</button>
              </div>
            </>
          )}
        </div>
      ) : <p className="text-[13px] text-muted">No prescription required for this order.</p>}

      <div className="border-t border-border pt-3 space-y-3">
        <p className="font-semibold text-[14px] flex items-center gap-2"><Truck size={16} /> Fulfillment status</p>
        <Field label="Status"><select className={INPUT_CLASS} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="placed">Placed</option><option value="rx_review">Rx Review</option><option value="packed">Packed</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option>
        </select></Field>
        <Field label="Courier tracking number (demo placeholder)"><input className={INPUT_CLASS} value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} placeholder="e.g. KL-8842-1094-IN" /></Field>
        <button type="button" onClick={onDispatch} className={BTN_OUTLINE}>Update Dispatch</button>
      </div>
    </div>
  );
}
