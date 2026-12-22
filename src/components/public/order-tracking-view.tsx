"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Circle, Truck, Store, Package, FileWarning, Upload, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPaise } from "@/lib/store-data";
import type { DemoOrder } from "@/lib/demo-orders";

const TIMELINE = ["placed", "rx_review", "packed", "shipped", "delivered"] as const;
const LABEL: Record<string, string> = {
  placed: "Placed",
  rx_review: "Rx Review",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
};

export function OrderTrackingView() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  const load = useCallback(() => {
    setLoading(true); setError("");
    fetch(`/api/orders/${encodeURIComponent(id)}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Order not found.");
        setOrder(j.order);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function reupload() {
    if (!order || !uploadName) return;
    setUploading(true); setUploadMsg("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}/prescription`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: uploadName }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not upload sample prescription.");
      setUploadMsg("Sample prescription re-uploaded and sent for review.");
      setUploadName("");
      load();
    } catch (e) {
      setUploadMsg(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  if (loading) return <div className="container-page py-12 text-muted">Loading order tracking...</div>;
  if (error || !order) return (
    <div className="container-page py-12 max-w-[680px] mx-auto text-center card-surface bg-surface p-8 space-y-4">
      <p className="font-headline text-[22px]" role="alert">{error || "Order not found."}</p>
      <Link href="/profile" className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold">Back to Profile</Link>
    </div>
  );

  const steps = order.fulfilment === "pickup"
    ? [
        { key: "placed", label: "Placed", note: "Order recorded" },
        { key: "packed", label: "Packed", note: `Packed at ${order.pickupBranch || "hospital"} pharmacy` },
        { key: "delivered", label: "Delivered (collected)", note: "Collected at hospital pickup" },
      ]
    : [
        { key: "placed", label: "Placed", note: "Order recorded" },
        ...(order.items.some((i) => i.prescriptionRequired) ? [{ key: "rx_review", label: "Rx Review", note: "Pharmacist review of sample prescription" }] : []),
        { key: "packed", label: "Packed", note: "Packed at Edappal pharmacy" },
        { key: "shipped", label: "Shipped", note: "In transit via courier partner" },
        { key: "delivered", label: "Delivered", note: "Estimated in 2–4 working days" },
      ];
  const currentIndex = steps.findIndex((s) => s.key === order.status);
  const rejected = order.status === "rejected";

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="max-w-[900px] mx-auto space-y-6">
        <div>
          <Link href="/profile" className="inline-flex items-center gap-2 min-h-[44px] text-[14px] font-semibold text-primary hover:underline mb-2"><ArrowLeft size={16} aria-hidden="true" /> Back to Profile</Link>
          <p className="text-[13px] font-semibold text-primary mb-1">Order Tracking</p>
          <h1 className="font-headline text-on-background">{order.refNo}</h1>
          <p className="text-[13px] text-muted mt-1">{new Date(order.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} • {order.fulfilment === "pickup" ? "Hospital Pickup" : "Home Delivery"} • Paid via {order.paymentMethod}</p>
        </div>

        <div className="p-3 rounded-[8px] bg-[#eef3ff] border border-[#cbd9f7] text-[#1a3d7a] text-[13px] flex gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Demo mode: mock order and payment. Status updates are simulated from the staff portal (Step 7). No real medicine is dispatched.</span>
        </div>

        {rejected && (
          <div className="card-surface bg-error-container border border-error p-5 space-y-3">
            <h2 className="font-headline text-[20px] flex items-center gap-2 text-on-error-container"><FileWarning size={20} aria-hidden="true" /> Prescription Rejected</h2>
            <p className="text-[14px] text-on-error-container">{order.prescription?.reason || "Uploaded sample prescription could not be verified."}</p>
            <p className="text-[13px] text-on-error-container">Refund note: the prescription item amount (with GST) is refunded in mock payment. Wellness items can still be dispatched.</p>
            <div className="bg-surface rounded-[8px] p-4 space-y-3">
              <p className="text-[14px] font-semibold">Upload New Sample Prescription</p>
              <p className="text-[12px] text-muted">Sample files only — do not upload real medical documents.</p>
              <input type="file" accept="image/*,.pdf" onChange={(e) => setUploadName(e.target.files?.[0]?.name || "")} className="block w-full text-[14px] file:min-h-[44px] file:mr-3 file:px-3 file:rounded-[8px] file:border file:border-border file:bg-surface-subtle file:font-medium" />
              {uploadName && <p className="text-[13px] text-[#1a6a50]">Selected: {uploadName}</p>}
              <Button onClick={reupload} disabled={!uploadName || uploading}><Upload size={16} aria-hidden="true" /> {uploading ? "Uploading..." : "Upload New Prescription"}</Button>
              {uploadMsg && <p className="text-[13px] text-primary" role="status">{uploadMsg}</p>}
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="card-surface bg-surface p-5 md:p-6">
          <h2 className="font-headline text-[20px] mb-5">Order Status</h2>
          <ol className="space-y-4">
            {steps.map((s, i) => {
              const done = currentIndex > i || order.status === "delivered";
              const active = currentIndex === i;
              return (
                <li key={s.key} className="flex gap-4 items-start">
                  <span className={`mt-0.5 shrink-0 ${done || active ? "text-primary" : "text-muted"}`}>
                    {done ? <CheckCircle2 size={22} aria-hidden="true" /> : active ? <Package size={22} aria-hidden="true" /> : <Circle size={20} aria-hidden="true" />}
                  </span>
                  <div>
                    <p className={`font-semibold text-[15px] ${done || active ? "text-on-background" : "text-muted"}`}>{s.label}{active && <span className="ml-2 text-[12px] font-medium px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container">Current</span>}</p>
                    <p className="text-[13px] text-muted">{s.note}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          {order.fulfilment === "delivery" ? (
            <div className="mt-6 pt-4 border-t border-border">
              <p className="text-[14px] font-semibold flex items-center gap-2"><Truck size={16} className="text-primary" aria-hidden="true" /> Courier Tracking Number</p>
              <p className="text-[14px] text-muted mt-1">{order.trackingNo ? <><strong className="text-on-background">{order.trackingNo}</strong> • Partner to be confirmed</> : "Assigned when the order ships (placeholder)."}</p>
            </div>
          ) : (
            <div className="mt-6 pt-4 border-t border-border text-[14px] text-muted flex items-center gap-2">
              <Store size={16} className="text-primary" aria-hidden="true" /> Hospital Pickup has no shipping charge and no courier tracking number.
            </div>
          )}
        </div>

        {/* Order details */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card-surface bg-surface p-5">
            <h2 className="font-headline text-[18px] mb-3">Items</h2>
            {order.items.map((i) => <p key={i.slug} className="text-[14px] flex justify-between gap-3 py-1.5 border-b border-border/60 last:border-0"><span>{i.quantity} × {i.name}{i.prescriptionRequired ? " (Rx)" : ""}</span><span>{formatPaise(i.price * i.quantity)}</span></p>)}
            <div className="space-y-1 text-[14px] pt-3">
              <p className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPaise(order.subtotal)}</span></p>
              <p className="flex justify-between"><span className="text-muted">GST</span><span>{formatPaise(order.gst)}</span></p>
              <p className="flex justify-between"><span className="text-muted">Shipping</span><span>{formatPaise(order.shipping)}</span></p>
              <p className="flex justify-between font-bold text-[16px] pt-2 border-t border-border"><span>Total</span><span>{formatPaise(order.total)}</span></p>
            </div>
          </div>
          <div className="card-surface bg-surface p-5 space-y-3 text-[14px]">
            <h2 className="font-headline text-[18px]">{order.fulfilment === "pickup" ? "Pickup Details" : "Delivery Details"}</h2>
            <p><span className="text-muted">Name: </span><strong>{order.customerName}</strong></p>
            <p><span className="text-muted">Mobile: </span>{order.customerMobile}</p>
            {order.fulfilment === "pickup" ? <p><span className="text-muted">Branch: </span>{order.pickupBranch || "Edappal"}</p> : <p><span className="text-muted">Address: </span>{order.address}, PIN {order.pinCode}</p>}
            {order.prescription && <p className="p-3 rounded-[8px] bg-surface-subtle border border-border text-[13px]"><strong>Sample prescription:</strong> {order.prescription.fileName} — <span className="capitalize">{order.prescription.status}</span></p>}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/store" className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold">Continue Shopping</Link>
          <Link href="/profile" className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] border border-primary text-primary font-semibold">My Profile</Link>
        </div>
      </div>
    </div>
  );
}
