"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, Upload, FileText, Truck, Store, CreditCard, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/public/cart-provider";
import { OrderSummary } from "@/components/public/order-summary";
import { checkPin, computeTotals, formatPaise, PICKUP_BRANCHES, type CartLine, type StoreProduct } from "@/lib/store-data";
import { isValidMobile, normalizeMobile } from "@/lib/booking";
import type { DemoOrder } from "@/lib/demo-orders";

type Step = 1 | 2 | 3 | 4;

export function CheckoutFlow() {
  const { items, hydrated, clear } = useCart();
  const [catalog, setCatalog] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState<Step>(1);
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [pickupBranch, setPickupBranch] = useState<string>("edappal");
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [address, setAddress] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [pinNote, setPinNote] = useState<{ ok: boolean; message: string } | null>(null);
  const [prescriptionFileName, setPrescriptionFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<DemoOrder | null>(null);

  const load = useCallback(() => {
    setLoading(true); setLoadError("");
    fetch("/api/products")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Could not load products.");
        setCatalog(j.products || []);
      })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const lines: CartLine[] = items
    .map((it) => ({ product: catalog.find((p) => p.slug === it.slug), quantity: it.quantity }))
    .filter((l): l is CartLine => Boolean(l.product));
  const hasRx = lines.some((l) => l.product.prescriptionRequired);
  const rxNames = lines.filter((l) => l.product.prescriptionRequired).map((l) => l.product.name).join(", ");
  const steps: { n: Step; label: string }[] = hasRx
    ? [{ n: 1, label: "Delivery" }, { n: 2, label: "Prescription" }, { n: 3, label: "Payment" }, { n: 4, label: "Confirmed" }]
    : [{ n: 1, label: "Delivery" }, { n: 3, label: "Payment" }, { n: 4, label: "Confirmed" }];
  const activeIndex = steps.findIndex((s) => s.n === step);

  function goTo(n: Step) { setError(""); setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); }

  function validateDelivery() {
    if (customerName.trim().length < 2 || !isValidMobile(normalizeMobile(customerMobile))) {
      setError("Please enter a valid name and 10-digit mobile number."); return false;
    }
    if (fulfilment === "pickup") {
      if (!PICKUP_BRANCHES.some((b) => b.id === pickupBranch)) { setError("Please choose a pickup branch."); return false; }
    } else {
      if (address.trim().length < 5) { setError("Please enter a delivery address."); return false; }
      const check = checkPin(pinCode);
      setPinNote(check);
      if (!check.ok) { setError(check.message); return false; }
    }
    return true;
  }

  function handlePrescriptionFile(file: File | undefined) {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    setPrescriptionFileName(file.name);
    setError("");
  }

  async function placeOrder() {
    setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ slug: i.slug, quantity: i.quantity })),
          fulfilment,
          pickupBranch: fulfilment === "pickup" ? pickupBranch : undefined,
          customerName,
          customerMobile,
          address: fulfilment === "delivery" ? address : undefined,
          pinCode: fulfilment === "delivery" ? pinCode.replace(/\D/g, "") : undefined,
          prescriptionFileName,
          paymentMethod,
          simulateFailure,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not place order. Your cart is preserved.");
      setOrder(json.order);
      clear();
      goTo(4);
    } catch (e) {
      // Failed payment / validation keeps all entered data and the cart intact.
      setError(e instanceof Error ? e.message : "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  }

  if ((!hydrated || loading) && step !== 4) {
    return <div className="container-page py-12 text-muted">Loading checkout...</div>;
  }
  if (loadError && step !== 4) {
    return <div className="container-page py-12 max-w-[680px] mx-auto text-center card-surface bg-error-container text-on-error-container p-6" role="alert">{loadError}<div className="mt-4"><Button variant="outline" onClick={load}>Retry</Button></div></div>;
  }
  if (lines.length === 0 && step !== 4) {
    return (
      <div className="container-page py-12 max-w-[680px] mx-auto text-center card-surface bg-surface p-8 space-y-4">
        <p className="font-headline text-[22px]">Your cart is empty</p>
        <p className="text-[14px] text-muted">Add items before checking out.</p>
        <Link href="/store" className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold">Browse Online Store</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="max-w-[1040px] mx-auto">
        <div className="mb-6">
          <p className="text-[13px] font-semibold text-primary mb-1">Step {step === 4 ? "Confirmed" : activeIndex + 1} of {steps.length}: {steps[activeIndex >= 0 ? activeIndex : steps.length - 1]?.label}</p>
          <h1 className="font-headline text-on-background">Checkout</h1>
          <div className="h-2 rounded-full bg-surface-subtle border border-border mt-3 overflow-hidden" aria-label={`Checkout progress ${Math.round(((activeIndex + 1) / steps.length) * 100)}%`}><div className="h-full bg-primary transition-all" style={{ width: `${Math.round(((activeIndex + 1) / steps.length) * 100)}%` }} /></div>
        </div>

        <div className="p-3 rounded-[8px] bg-[#eef3ff] border border-[#cbd9f7] text-[#1a3d7a] text-[13px] mb-6 flex gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Demo mode: mock payment and sample files only. No OTP or real transaction. Do not upload real prescriptions or personal health information.</span>
        </div>

        {error && <div className="p-3 rounded-[8px] bg-error-container border border-error text-on-error-container text-[14px] mb-5" role="alert">{error}</div>}

        {step === 4 && order ? (
          <div className="text-center space-y-6 py-4">
            <div className="h-16 w-16 rounded-full bg-primary-container text-primary mx-auto flex items-center justify-center"><CheckCircle2 size={36} aria-hidden="true" /></div>
            <div>
              <h2 className="font-headline text-[26px] mb-1">Order Confirmed</h2>
              <p className="text-[14px] text-muted">Order ID: <strong className="text-on-background">{order.refNo}</strong></p>
              <p className="text-[15px] text-muted mt-2">
                {order.status === "rx_review" ? "Your prescription is Pending review by our hospital pharmacist before dispatch." : order.fulfilment === "pickup" ? "Packed for hospital pickup (no shipping charge)." : "Processing at Edappal pharmacy."}
              </p>
            </div>
            <div className="card-surface bg-surface-subtle p-5 text-left max-w-[560px] mx-auto space-y-3">
              <p className="font-semibold text-[15px]">Order Summary</p>
              {order.items.map((i) => <p key={i.slug} className="text-[14px] flex justify-between gap-3"><span>{i.quantity} × {i.name}</span><span>{formatPaise(i.price * i.quantity)}</span></p>)}
              <p className="text-[13px] text-muted flex justify-between gap-3"><span>GST &amp; Shipping</span><span>{formatPaise(order.gst + order.shipping)}</span></p>
              <p className="font-bold text-[16px] flex justify-between gap-3 border-t border-border pt-2"><span>Total Paid ({order.paymentMethod})</span><span>{formatPaise(order.total)}</span></p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={`/orders/${order.id}`} className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]"><Truck size={16} aria-hidden="true" /> Track Order</Link>
              <Link href="/store" className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] border border-primary text-primary font-semibold hover:bg-primary-container/30">Continue Shopping</Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-start">
            <div className="card-surface bg-white p-5 md:p-7 space-y-6">
              {/* STEP 1 DELIVERY */}
              {step === 1 && (
                <>
                  <h2 className="font-headline text-[22px]">Delivery Address</h2>
                  <fieldset>
                    <legend className="text-[15px] font-semibold mb-2">Fulfilment <span className="text-error">*</span></legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {([
                        ["delivery", "Home Delivery", "Courier to your address"],
                        ["pickup", "Hospital Pickup", "No shipping charge"],
                      ] as const).map(([v, label, sub]) => (
                        <button key={v} type="button" onClick={() => { setFulfilment(v); setError(""); }} aria-pressed={fulfilment === v} className={`text-left min-h-[72px] p-4 rounded-[10px] border-2 ${fulfilment === v ? "border-primary bg-primary-container/20" : "border-border hover:border-primary/40"}`}>
                          <span className="flex items-center gap-2 font-semibold">{v === "delivery" ? <Truck size={17} className="text-primary" aria-hidden="true" /> : <Store size={17} className="text-primary" aria-hidden="true" />} {label}</span>
                          <span className="block text-[12px] text-muted mt-0.5">{sub}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {fulfilment === "pickup" && (
                    <label className="block">
                      <span className="block text-[14px] font-medium mb-1">Pickup branch <span className="text-error">*</span></span>
                      <select value={pickupBranch} onChange={(e) => setPickupBranch(e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white">
                        {PICKUP_BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                    </label>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="block text-[14px] font-medium mb-1">Full name <span className="text-error">*</span></span>
                      <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" autoComplete="name" placeholder="Full name" />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="block text-[14px] font-medium mb-1">Mobile number <span className="text-error">*</span></span>
                      <input type="tel" value={customerMobile} onChange={(e) => setCustomerMobile(e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" autoComplete="tel" placeholder="10-digit mobile number" />
                    </label>

                    {fulfilment === "delivery" && (
                      <>
                        <label className="block sm:col-span-2">
                          <span className="block text-[14px] font-medium mb-1">House / Street address <span className="text-error">*</span></span>
                          <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" placeholder="House / Street address" />
                        </label>
                        <div className="sm:col-span-2">
                          <label className="block">
                            <span className="block text-[14px] font-medium mb-1">PIN code <span className="text-error">*</span></span>
                            <div className="flex gap-2">
                              <input inputMode="numeric" maxLength={6} value={pinCode} onChange={(e) => { setPinCode(e.target.value.replace(/\D/g, "")); setPinNote(null); }} className="flex-1 min-h-[48px] px-3 rounded-[8px] border border-border bg-white" placeholder="6-digit PIN code" />
                              <Button type="button" variant="outline" onClick={() => setPinNote(checkPin(pinCode))}>Check</Button>
                            </div>
                          </label>
                          {pinNote && <p className={`text-[13px] mt-2 ${pinNote.ok ? "text-[#1a6a50]" : "text-error"}`}>{pinNote.message}</p>}
                        </div>
                      </>
                    )}
                  </div>
                  <p className="text-[13px] text-muted">No OTP or verification step for now.</p>
                  <div className="flex justify-end pt-2">
                    <Button onClick={() => { if (validateDelivery()) goTo(hasRx ? 2 : 3); }} className="w-full sm:w-auto">Continue <ArrowRight size={16} aria-hidden="true" /></Button>
                  </div>
                </>
              )}

              {/* STEP 2 PRESCRIPTION */}
              {step === 2 && hasRx && (
                <>
                  <h2 className="font-headline text-[22px]">Upload Prescription</h2>
                  <p className="text-[14px] text-muted">Required for {rxNames}. Our hospital pharmacist will verify it before dispatch. If it cannot be verified, the prescription item amount is refunded.</p>
                  <div className="p-3 rounded-[8px] bg-[#fff3e8] border border-[#f2dccb] text-[#7a3b16] text-[13px]">Sample files only. Do not upload real patient prescriptions or personal health information in demo mode.</div>
                  <div className="card-surface bg-surface-subtle p-5 space-y-3">
                    <label className="flex flex-col items-center justify-center min-h-[140px] border-2 border-dashed border-border rounded-[10px] bg-white cursor-pointer p-4 text-center hover:border-primary/50">
                      <Upload size={26} className="text-primary mb-2" aria-hidden="true" />
                      <span className="font-semibold text-[14px]">Choose a sample photo or PDF</span>
                      <span className="text-[12px] text-muted mt-1">JPG, PNG, PDF</span>
                      <input type="file" accept="image/*,.pdf" onChange={(e) => handlePrescriptionFile(e.target.files?.[0])} className="sr-only" />
                    </label>
                    {prescriptionFileName && (
                      <div className="flex items-center gap-3 p-3 rounded-[8px] bg-white border border-border">
                        {previewUrl ? <img src={previewUrl} alt="Sample prescription preview" className="w-14 h-14 object-cover rounded-[6px] border border-border" /> : <FileText size={24} className="text-primary" aria-hidden="true" />}
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold truncate">{prescriptionFileName}</p>
                          <p className="text-[12px] text-[#1a6a50]">Status: Pending review (sample)</p>
                        </div>
                        <button type="button" onClick={() => { setPrescriptionFileName(null); setPreviewUrl(null); }} className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-error" aria-label="Remove sample file"><X size={18} /></button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 justify-between pt-2">
                    <Button variant="outline" onClick={() => goTo(1)}><ArrowLeft size={16} aria-hidden="true" /> Back</Button>
                    <Button onClick={() => { if (!prescriptionFileName) { setError("Please choose a sample prescription file."); return; } goTo(3); }} className="w-full sm:w-auto">Continue <ArrowRight size={16} aria-hidden="true" /></Button>
                  </div>
                </>
              )}

              {/* STEP 3 PAYMENT */}
              {step === 3 && (
                <>
                  <h2 className="font-headline text-[22px]">Payment</h2>
                  <fieldset>
                    <legend className="text-[14px] font-semibold mb-2">Choose a mock payment method</legend>
                    <div className="space-y-2">
                      {([
                        ["upi", "UPI (GPay, PhonePe, BHIM)", "Mock — no real UPI app opens"],
                        ["card", "Credit / Debit Card", "Mock — no card details collected"],
                        ["netbanking", "Net Banking", "Mock — no real bank login"],
                      ] as const).map(([v, label, sub]) => (
                        <button key={v} type="button" onClick={() => setPaymentMethod(v)} aria-pressed={paymentMethod === v} className={`w-full text-left min-h-[64px] p-4 rounded-[10px] border-2 flex items-center gap-3 ${paymentMethod === v ? "border-primary bg-primary-container/20" : "border-border hover:border-primary/40"}`}>
                          <CreditCard size={18} className="text-primary shrink-0" aria-hidden="true" />
                          <span><span className="block font-semibold text-[14px]">{label}</span><span className="block text-[12px] text-muted">{sub}</span></span>
                        </button>
                      ))}
                      <div className="min-h-[64px] p-4 rounded-[10px] border-2 border-border bg-surface-subtle opacity-70 flex items-center gap-3">
                        <span className="text-[14px] font-semibold">Cash on Delivery</span>
                        <span className="text-[12px] text-muted">P1 — not enabled in demo (eligible Kerala PIN codes planned)</span>
                      </div>
                    </div>
                  </fieldset>

                  <label className="flex items-start gap-3 text-[13px] text-muted p-3 rounded-[8px] bg-surface-subtle border border-border">
                    <input type="checkbox" checked={simulateFailure} onChange={(e) => setSimulateFailure(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#B3261E]" />
                    <span><strong className="text-on-background">Simulate payment failure (demo)</strong> — preview the failed-payment state and confirm your cart is preserved.</span>
                  </label>

                  <div className="flex flex-wrap gap-3 justify-between pt-2">
                    <Button variant="outline" onClick={() => goTo(hasRx ? 2 : 1)}><ArrowLeft size={16} aria-hidden="true" /> Back</Button>
                    <Button onClick={placeOrder} disabled={submitting} className="w-full sm:w-auto">
                      <CheckCircle2 size={16} aria-hidden="true" /> {submitting ? "Placing order..." : `Place Order · ${formatPaise(computeTotals(lines, fulfilment, fulfilment === "delivery" ? pinCode : null).total)}`}
                    </Button>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-4 lg:sticky lg:top-[130px]">
              <OrderSummary lines={lines} fulfilment={fulfilment} pinCode={fulfilment === "delivery" ? pinCode : null} collapsible />
              <p className="text-[12px] text-muted px-1">{fulfilment === "pickup" ? "Hospital Pickup: no shipping charge and no courier number." : "Shipping estimate includes weight and PIN code; final amount shown at checkout."}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
