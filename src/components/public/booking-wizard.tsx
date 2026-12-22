"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Clock, Phone, Upload, ArrowLeft, ArrowRight, MapPin, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SLOT_GROUPS, formatISTDateLong, formatISTDateShort, formatISTTime, istDateKey, type SlotGroupId, type VisitType } from "@/lib/booking";
import { BRANCHES, SITE } from "@/lib/utils";
import { TREATMENTS } from "@/lib/site-data";
import type { DemoBooking, DemoSlot } from "@/lib/demo-store";

type Step = 1 | 2 | 3 | 4 | 5;
type Form = {
  visitType: VisitType;
  branchId: string;
  departmentId: string;
  doctorId: string;
  date: string;
  slot: DemoSlot | null;
  patientName: string;
  age: string;
  gender: string;
  mobile: string;
  symptoms: string;
  consent: boolean;
  fileName: string | null;
};

function initialDate() {
  const ist = new Date(Date.now() + 330 * 60 * 1000);
  const d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  return istDateKey(d);
}

function nextDates(n: number) {
  const ist = new Date(Date.now() + 330 * 60 * 1000);
  const base = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(base.getTime() + i * 24 * 60 * 60 * 1000);
    return { key: istDateKey(d), date: d, label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : "" };
  });
}

const STEPS = [
  { n: 1, label: "Visit" },
  { n: 2, label: "Date & Time" },
  { n: 3, label: "Patient Details" },
  { n: 4, label: "Verify & Review" },
  { n: 5, label: "Confirmed" },
] as const;

function WizardInner() {
  const params = useSearchParams();
  const initialDept = params.get("department") || "";
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<Form>({
    visitType: "in_clinic",
    branchId: "demo-branch-edappal",
    departmentId: initialDept,
    doctorId: "any",
    date: initialDate(),
    slot: null,
    patientName: "",
    age: "",
    gender: "",
    mobile: "",
    symptoms: "",
    consent: false,
    fileName: null,
  });
  const [slots, setSlots] = useState<DemoSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [group, setGroup] = useState<SlotGroupId | "all">("all");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<DemoBooking | null>(null);
  const dates = nextDates(7);

  const update = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (step !== 2) return;
    let cancelled = false;
    setSlotsLoading(true); setSlotsError("");
    const qs = new URLSearchParams({
      date: form.date,
      visitType: form.visitType,
      branchId: form.branchId,
      departmentId: form.departmentId,
      doctorId: form.doctorId,
    });
    fetch(`/api/booking/slots?${qs}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Could not load slots.");
        if (!cancelled) { setSlots(j.slots || []); setForm((f) => ({ ...f, slot: f.slot && (j.slots || []).some((s: DemoSlot) => s.id === f.slot?.id && s.available > 0) ? f.slot : null })); }
      })
      .catch((e) => { if (!cancelled) setSlotsError(e.message); })
      .finally(() => { if (!cancelled) setSlotsLoading(false); });
    return () => { cancelled = true; };
  }, [step, form.date, form.visitType, form.branchId, form.departmentId, form.doctorId]);

  function goTo(n: Step) { setError(""); setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); }

  function validateStep1() {
    if (form.visitType === "in_clinic" && !form.branchId) { setError("Please choose a branch."); return false; }
    if (!form.departmentId) { setError("Please choose a department."); return false; }
    return true;
  }
  function validateStep2() {
    if (!form.slot || form.slot.available <= 0) { setError("Please choose an available slot."); return false; }
    return true;
  }
  function validateStep3() {
    if (form.patientName.trim().length < 2 || !form.age || !form.gender || !/^[6-9]\d{9}$/.test(form.mobile.replace(/\D/g, "").slice(-10)) || !form.consent) {
      setError("Please complete all required fields and give consent.");
      return false;
    }
    return true;
  }

  async function confirm() {
    setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, slotId: form.slot?.id }),
      });
      const json = await res.json();
      if (!res.ok) {
        // Keep entered data; refresh slots if conflict
        if (res.status === 409 && step >= 2) {
          setForm((f) => ({ ...f, slot: null }));
          setStep(2);
        }
        throw new Error(json.error || "Could not complete booking.");
      }
      setConfirmed(json.booking);
      goTo(5);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not complete booking.");
    } finally {
      setSubmitting(false);
    }
  }

  const deptName = TREATMENTS.find((t) => t.slug === form.departmentId)?.name || "Department to be selected";

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="max-w-[960px] mx-auto">
        <div className="mb-6">
          <p className="text-[13px] font-semibold text-primary mb-1">Appointment Booking</p>
          <h1 className="font-headline text-on-background mb-2">Book your visit</h1>
          <p className="text-[15px] text-muted">Clinic hours: 8:00 AM – 7:00 PM daily (1:00 – 2:00 PM break). No OTP or online payment needed.</p>
        </div>

        {/* Stepper */}
        <ol className="flex gap-2 overflow-x-auto pb-2 mb-6" aria-label="Booking steps">
          {STEPS.map((s) => {
            const active = step === s.n;
            const done = step > s.n;
            return (
              <li key={s.n} className={`min-w-[120px] flex-1 rounded-[10px] border px-3 py-2 text-[13px] font-semibold ${active ? "bg-primary text-on-primary border-primary" : done ? "bg-primary-container/40 text-on-primary-container border-[#a7dcc4]" : "bg-surface text-muted border-border"}`}>
                <span className="inline-flex items-center gap-2">
                  <span className={`h-6 w-6 rounded-full inline-flex items-center justify-center text-[12px] ${active ? "bg-white/20" : done ? "bg-primary text-white" : "bg-surface-subtle border border-border"}`}>{done ? "✓" : s.n}</span>
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="p-3 rounded-[8px] bg-[#eef3ff] border border-[#cbd9f7] text-[#1a3d7a] text-[13px] mb-6 flex gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Demo mode: sample data only. Report uploads accept sample files only — do not upload real patient reports or personal health information.</span>
        </div>

        {error && <div className="p-3 rounded-[8px] bg-error-container border border-error text-on-error-container text-[14px] mb-5" role="alert">{error}</div>}

        <div className="card-surface p-5 md:p-7 bg-white">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-headline text-[22px]">Step 1: Visit Details</h2>
              <fieldset>
                <legend className="text-[15px] font-semibold mb-2">Visit type <span className="text-error">*</span></legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    ["in_clinic", "In-clinic", "Visit the hospital"],
                    ["video", "Video consultation", "Remote consultation (link/process to be confirmed)"],
                  ] as const).map(([v, label, sub]) => (
                    <button key={v} type="button" onClick={() => update("visitType", v)} className={`text-left min-h-[72px] p-4 rounded-[10px] border-2 transition-colors ${form.visitType === v ? "border-primary bg-primary-container/20" : "border-border bg-white hover:border-primary/40"}`} aria-pressed={form.visitType === v}>
                      <span className="block font-semibold text-on-background">{label}</span>
                      <span className="block text-[13px] text-muted mt-0.5">{sub}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              {form.visitType === "in_clinic" && (
                <label className="block">
                  <span className="block text-[15px] font-semibold mb-2">Branch <span className="text-error">*</span></span>
                  <select value={form.branchId} onChange={(e) => update("branchId", e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white">
                    {BRANCHES.map((b) => <option key={b.id} value={b.id === "edappal" ? "demo-branch-edappal" : "demo-branch-alathiyur"}>{b.name}{b.id === "alathiyur" ? " (details to confirm)" : ""}</option>)}
                  </select>
                </label>
              )}

              <label className="block">
                <span className="block text-[15px] font-semibold mb-2">Department <span className="text-error">*</span></span>
                <select value={form.departmentId} onChange={(e) => { update("departmentId", e.target.value); update("doctorId", "any"); }} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white">
                  <option value="">Select department</option>
                  {TREATMENTS.map((t, i) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                </select>
              </label>

              <label className="block">
                <span className="block text-[15px] font-semibold mb-2">Preferred doctor</span>
                <select value={form.doctorId} onChange={(e) => update("doctorId", e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white">
                  <option value="any">Any available</option>
                </select>
                <span className="block text-[13px] text-muted mt-1">Doctor preference is “Any available” for now; availability is confirmed by the hospital.</span>
              </label>

              <div className="flex justify-end pt-2">
                <Button onClick={() => { if (validateStep1()) goTo(2); }} className="w-full sm:w-auto">
                  Continue to Date &amp; Time <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-headline text-[22px]">Step 2: Date &amp; Time</h2>
              <div>
                <p className="text-[15px] font-semibold mb-2">Choose a date</p>
                <div className="flex gap-2 overflow-x-auto pb-2" role="radiogroup" aria-label="Date">
                  {dates.map((d) => {
                    const active = form.date === d.key;
                    return (
                      <button key={d.key} type="button" onClick={() => { update("date", d.key); update("slot", null); }} aria-checked={active} role="radio" className={`min-w-[92px] min-h-[68px] px-3 py-2 rounded-[10px] border-2 text-center shrink-0 ${active ? "border-primary bg-primary text-on-primary" : "border-border bg-white hover:border-primary/40"}`}>
                        <span className="block text-[12px] font-medium">{d.label || formatISTDateShort(d.date).split(",")[0]}</span>
                        <span className="block text-[16px] font-bold">{formatISTDateShort(d.date).split(",")[1]?.trim() || formatISTDateShort(d.date)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Time of day">
                <button type="button" onClick={() => setGroup("all")} role="tab" aria-selected={group === "all"} className={`min-h-[44px] px-4 rounded-full border text-[14px] font-semibold ${group === "all" ? "bg-primary text-on-primary border-primary" : "bg-surface border-border"}`}>All</button>
                {SLOT_GROUPS.map((g) => (
                  <button key={g.id} type="button" onClick={() => setGroup(g.id)} role="tab" aria-selected={group === g.id} className={`min-h-[44px] px-4 rounded-full border text-[14px] font-semibold ${group === g.id ? "bg-primary text-on-primary border-primary" : "bg-surface border-border"}`}>{g.label}</button>
                ))}
              </div>

              {slotsLoading && <p className="text-[15px] text-muted py-6">Loading available slots...</p>}
              {slotsError && <p className="text-[14px] text-error" role="alert">{slotsError}</p>}
              {!slotsLoading && !slotsError && (
                <div className="space-y-5">
                  {SLOT_GROUPS.filter((g) => group === "all" || group === g.id).map((g) => {
                    const list = slots.filter((s) => s.group === g.id);
                    return (
                      <div key={g.id}>
                        <div className="flex items-baseline justify-between gap-3 mb-2">
                          <h3 className="font-headline text-[17px]">{g.label}</h3>
                          <span className="text-[12px] text-muted">{g.note}</span>
                        </div>
                        {list.length === 0 ? <p className="text-[14px] text-muted">No slots in this group.</p> : (
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {list.map((s) => {
                              const full = s.available <= 0;
                              const selected = form.slot?.id === s.id;
                              return (
                                <button key={s.id} type="button" disabled={full} onClick={() => { update("slot", s); setError(""); }} aria-pressed={selected} className={`min-h-[60px] p-3 rounded-[10px] border-2 text-left transition-colors ${full ? "bg-surface-subtle border-border text-muted cursor-not-allowed opacity-65" : selected ? "border-primary bg-primary-container/30" : "border-border bg-white hover:border-primary/50"}`}>
                                  <span className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-on-background flex items-center gap-1.5"><Clock size={15} className="text-primary" aria-hidden="true" /> {formatISTTime(new Date(s.startsAt))}</span>
                                    <span className={`text-[12px] font-medium ${full ? "text-error" : "text-[#1a6a50]"}`}>{full ? "Full" : `${s.available} left`}</span>
                                  </span>
                                  <span className="block text-[12px] text-muted mt-1 truncate">{s.doctorName} • {s.branchName}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {form.slot && (
                <div className="p-3 rounded-[8px] bg-primary-container/25 border border-[#b4dfca] text-[14px]">
                  <strong>Selected:</strong> {formatISTDateLong(new Date(form.slot.startsAt))}, {formatISTTime(new Date(form.slot.startsAt))} — {form.slot.doctorName} ({form.slot.branchName})
                </div>
              )}

              <div className="flex flex-wrap gap-3 justify-between pt-2">
                <Button variant="outline" onClick={() => goTo(1)}><ArrowLeft size={16} aria-hidden="true" /> Back</Button>
                <Button onClick={() => { if (validateStep2()) goTo(3); }} className="w-full sm:w-auto">Continue <ArrowRight size={16} aria-hidden="true" /></Button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-headline text-[22px]">Step 3: Patient Details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="block text-[14px] font-medium mb-1">Patient full name <span className="text-error">*</span></span>
                  <input value={form.patientName} onChange={(e) => update("patientName", e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" placeholder="Full name" autoComplete="name" />
                </label>
                <label className="block">
                  <span className="block text-[14px] font-medium mb-1">Age <span className="text-error">*</span></span>
                  <input type="number" min={0} max={120} value={form.age} onChange={(e) => update("age", e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" placeholder="Age" />
                </label>
                <label className="block">
                  <span className="block text-[14px] font-medium mb-1">Gender <span className="text-error">*</span></span>
                  <select value={form.gender} onChange={(e) => update("gender", e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white">
                    <option value="">Select</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option>
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="block text-[14px] font-medium mb-1">Mobile number <span className="text-error">*</span></span>
                  <input type="tel" value={form.mobile} onChange={(e) => update("mobile", e.target.value)} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" placeholder="10-digit mobile number" autoComplete="tel" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="block text-[14px] font-medium mb-1">Symptoms or notes (optional)</span>
                  <textarea rows={3} value={form.symptoms} onChange={(e) => update("symptoms", e.target.value)} className="w-full px-3 py-3 rounded-[8px] border border-border bg-white min-h-[100px]" placeholder="Briefly describe your concern (optional; do not include sensitive details in demo)" />
                </label>
              </div>

              <div className="p-4 rounded-[10px] border border-border bg-surface-subtle">
                <p className="text-[14px] font-semibold flex items-center gap-2 mb-1"><Upload size={16} className="text-primary" aria-hidden="true" /> Report upload (optional, P1)</p>
                <p className="text-[12px] text-muted mb-3">Sample files only. Do not upload real patient reports or personal health information in demo mode.</p>
                <input type="file" accept="image/*,.pdf" onChange={(e) => update("fileName", e.target.files?.[0]?.name || null)} className="block w-full text-[14px] file:min-h-[44px] file:mr-3 file:px-3 file:rounded-[8px] file:border file:border-border file:bg-white file:font-medium" />
                {form.fileName && <p className="text-[13px] text-[#1a6a50] mt-2">Sample selected: {form.fileName}</p>}
              </div>

              <label className="flex items-start gap-3 text-[14px] text-on-background">
                <input type="checkbox" checked={form.consent} onChange={(e) => update("consent", e.target.checked)} className="mt-1 h-5 w-5 accent-[#155E45]" />
                <span>I consent to being contacted regarding this appointment. <span className="text-error">*</span> (Demo sample data only.)</span>
              </label>

              <div className="flex flex-wrap gap-3 justify-between pt-2">
                <Button variant="outline" onClick={() => goTo(2)}><ArrowLeft size={16} aria-hidden="true" /> Back</Button>
                <Button onClick={() => { if (validateStep3()) goTo(4); }} className="w-full sm:w-auto">Review booking <ArrowRight size={16} aria-hidden="true" /></Button>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-headline text-[22px]">Step 4: Verify &amp; Review</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="card-surface bg-surface-subtle p-4">
                  <h3 className="font-headline text-[16px] mb-2">Visit</h3>
                  <dl className="space-y-1.5 text-[14px]">
                    <div><dt className="text-muted inline">Type: </dt><dd className="inline font-medium">{form.visitType === "video" ? "Video consultation" : "In-clinic"}</dd></div>
                    {form.visitType === "in_clinic" && <div><dt className="text-muted inline">Branch: </dt><dd className="inline font-medium">{BRANCHES.find((b) => (b.id === "edappal" ? "demo-branch-edappal" : "demo-branch-alathiyur") === form.branchId)?.name}</dd></div>}
                    <div><dt className="text-muted inline">Department: </dt><dd className="inline font-medium">{deptName}</dd></div>
                    <div><dt className="text-muted inline">Doctor: </dt><dd className="inline font-medium">{form.slot?.doctorName || "Any available"}</dd></div>
                    <div><dt className="text-muted inline">Slot: </dt><dd className="inline font-medium">{form.slot ? `${formatISTDateLong(new Date(form.slot.startsAt))}, ${formatISTTime(new Date(form.slot.startsAt))}` : "—"}</dd></div>
                  </dl>
                </div>
                <div className="card-surface bg-surface-subtle p-4">
                  <h3 className="font-headline text-[16px] mb-2">Patient</h3>
                  <dl className="space-y-1.5 text-[14px]">
                    <div><dt className="text-muted inline">Name: </dt><dd className="inline font-medium">{form.patientName}</dd></div>
                    <div><dt className="text-muted inline">Age / Gender: </dt><dd className="inline font-medium">{form.age} / {form.gender}</dd></div>
                    <div><dt className="text-muted inline">Mobile: </dt><dd className="inline font-medium">{form.mobile}</dd></div>
                    {form.symptoms && <div><dt className="text-muted inline">Notes: </dt><dd className="inline">{form.symptoms}</dd></div>}
                    {form.fileName && <div><dt className="text-muted inline">Sample file: </dt><dd className="inline">{form.fileName}</dd></div>}
                  </dl>
                </div>
              </div>
              <p className="text-[14px] text-muted">No OTP verification or online payment in demo mode. By confirming, your slot is reserved immediately (subject to availability).</p>
              <div className="flex flex-wrap gap-3 justify-between pt-2">
                <Button variant="outline" onClick={() => goTo(3)}><ArrowLeft size={16} aria-hidden="true" /> Back</Button>
                <Button onClick={confirm} disabled={submitting} className="w-full sm:w-auto">
                  <CheckCircle2 size={16} aria-hidden="true" /> {submitting ? "Confirming..." : "Confirm appointment"}
                </Button>
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && confirmed && (
            <div className="text-center space-y-6 py-4">
              <div className="h-16 w-16 rounded-full bg-primary-container text-primary mx-auto flex items-center justify-center"><CheckCircle2 size={36} aria-hidden="true" /></div>
              <div>
                <h2 className="font-headline text-[26px] text-on-background mb-2">Appointment Confirmed</h2>
                <p className="text-[16px] text-muted">Your booking reference is</p>
                <p className="font-headline text-[28px] text-primary mt-1">{confirmed.refNo}</p>
                <p className="text-[13px] text-muted mt-2">{confirmed.notificationNote}</p>
              </div>
              <div className="card-surface bg-surface-subtle p-5 text-left max-w-[560px] mx-auto space-y-2 text-[14px]">
                <p><strong>Slot:</strong> {formatISTDateLong(new Date(confirmed.startsAt))}, {formatISTTime(new Date(confirmed.startsAt))}</p>
                <p><strong>Department:</strong> {confirmed.departmentName}</p>
                <p><strong>Doctor:</strong> {confirmed.doctorName}</p>
                <p><strong>Visit:</strong> {confirmed.visitType === "video" ? "Video consultation" : "In-clinic"} {confirmed.branchName && confirmed.visitType === "in_clinic" ? `• ${confirmed.branchName}` : ""}</p>
                <p className="pt-2 text-muted flex items-start gap-2"><MapPin size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" /> <span>Arrival &amp; directions: {SITE.address}. Please arrive 10 minutes early.</span></p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/profile" className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]">My Bookings / Profile</Link>
                <Link href="/" className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] border border-primary text-primary font-semibold hover:bg-primary-container/30">Home</Link>
                <a href={`tel:${SITE.phoneTel}`} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[8px] border border-border text-on-background font-semibold hover:bg-surface-subtle"><Phone size={16} aria-hidden="true" /> Call Hospital</a>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center gap-2 text-[13px] text-muted justify-center">
          <CalendarDays size={15} aria-hidden="true" /> Need help booking? Call <a className="text-primary font-semibold hover:underline" href={`tel:${SITE.phoneTel}`}>{SITE.phone}</a>
        </div>
      </div>
    </div>
  );
}

export function BookingWizard() {
  return <Suspense fallback={<div className="container-page py-12 text-muted">Loading booking...</div>}><WizardInner /></Suspense>;
}
