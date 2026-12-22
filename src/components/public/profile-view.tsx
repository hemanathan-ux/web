"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarDays, ShoppingBag, FileText, UserRound, LogOut, CheckCircle2, AlertCircle, Plus, Pencil, Upload } from "lucide-react";
import { formatISTDateLong, formatISTTime } from "@/lib/booking";
import { DEFAULT_FAMILY, getActiveProfileId, getFamilyProfiles, setActiveProfileId, setDemoRole, setFamilyProfiles, type FamilyProfile } from "@/lib/demo-session";
import type { DemoBooking } from "@/lib/demo-store";
import type { DemoOrder } from "@/lib/demo-orders";
import { formatPaise } from "@/lib/store-data";

type Tab = "bookings" | "orders" | "prescriptions" | "details";

type ApiBooking = Omit<DemoBooking, "startsAt"> & { startsAt: string | Date };

export function ProfileView() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("bookings");
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [family, setFamily] = useState<FamilyProfile[]>(DEFAULT_FAMILY);
  const [activeId, setActiveId] = useState<string>(DEFAULT_FAMILY[0].id);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: "", age: "", gender: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setFamily(getFamilyProfiles());
    const id = getActiveProfileId();
    const list = getFamilyProfiles();
    setActiveId(list.some((p) => p.id === id) ? id : list[0].id);
    fetch("/api/profile")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Could not load profile data.");
        setBookings(j.bookings || []);
        setOrders(j.orders || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => { setNow(Date.now()); setLoading(false); });
  }, []);

  const active = family.find((p) => p.id === activeId) || family[0];

  function switchProfile(id: string) {
    setActiveId(id); setActiveProfileId(id); setEditing(false); setSaved(false);
  }
  function startEdit() {
    setDraft({ name: active.name, age: active.age, gender: active.gender });
    setEditing(true); setSaved(false);
  }
  function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    const next = family.map((p) => p.id === active.id ? { ...p, name: draft.name.trim(), age: draft.age, gender: draft.gender } : p);
    setFamily(next); setFamilyProfiles(next); setEditing(false); setSaved(true);
  }
  function addFamily() {
    const id = `sample-${Date.now()}`;
    const next = [...family, { id, name: "New Sample Family Member (Demo)", age: "30", gender: "Female", relation: "Family" }];
    setFamily(next); setFamilyProfiles(next); switchProfile(id);
  }
  function logout() {
    setDemoRole(null);
    router.push("/");
  }

  const upcoming = bookings.filter((b) => new Date(b.startsAt).getTime() >= (now ?? 0) && b.status !== "cancelled" && b.status !== "completed");
  const past = bookings.filter((b) => !(new Date(b.startsAt).getTime() >= (now ?? 0) && b.status !== "cancelled" && b.status !== "completed"));

  const TABS: { id: Tab; label: string; icon: typeof CalendarDays; count?: number }[] = [
    { id: "bookings", label: "Bookings", icon: CalendarDays, count: bookings.length },
    { id: "orders", label: "Orders", icon: ShoppingBag, count: orders.length },
    { id: "prescriptions", label: "Prescriptions", icon: FileText },
    { id: "details", label: "Profile details", icon: UserRound },
  ];

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="max-w-[1040px] mx-auto">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-[13px] font-semibold text-primary mb-1">My Profile</p>
            <h1 className="font-headline text-on-background mb-1">{active.name}</h1>
            <p className="text-[14px] text-muted">Sample family profile • Fictional demo data only</p>
          </div>
          <button type="button" onClick={logout} className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-[8px] border border-border bg-white font-semibold hover:bg-surface-subtle">
            <LogOut size={16} aria-hidden="true" /> Logout
          </button>
        </div>

        <div className="p-3 rounded-[8px] bg-[#eef3ff] border border-[#cbd9f7] text-[#1a3d7a] text-[13px] mb-6 flex gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Demo mode: bookings and orders made in this demo appear here. Report and prescription uploads accept <strong>sample files only</strong> — do not upload real patient data.</span>
        </div>

        {/* Family switcher */}
        <div className="mb-6">
          <p className="text-[14px] font-semibold mb-2">Switch family profile (same number)</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {family.map((p) => (
              <button key={p.id} type="button" onClick={() => switchProfile(p.id)} aria-pressed={p.id === activeId} className={`min-h-[48px] px-4 rounded-full border text-[14px] font-semibold whitespace-nowrap ${p.id === activeId ? "bg-primary text-on-primary border-primary" : "bg-surface text-on-background border-border hover:border-primary/40"}`}>
                {p.name} <span className="text-[12px] opacity-80">({p.relation})</span>
              </button>
            ))}
            <button type="button" onClick={addFamily} className="min-h-[48px] px-3 rounded-full border border-border bg-surface inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:border-primary/40">
              <Plus size={15} aria-hidden="true" /> Add sample profile
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 border-b border-border" role="tablist" aria-label="Profile sections">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = tab === t.id;
            return (
              <button key={t.id} type="button" role="tab" aria-selected={isActive} onClick={() => setTab(t.id)} className={`min-h-[48px] px-4 inline-flex items-center gap-2 border-b-[3px] text-[14px] font-semibold whitespace-nowrap ${isActive ? "border-primary text-primary" : "border-transparent text-muted hover:text-on-background"}`}>
                <Icon size={16} aria-hidden="true" /> {t.label}{typeof t.count === "number" ? ` (${t.count})` : ""}
              </button>
            );
          })}
        </div>

        {error && <div className="p-3 rounded-[8px] bg-error-container text-on-error-container text-[14px] mb-5" role="alert">{error}</div>}
        {loading && <p className="text-[15px] text-muted py-8">Loading profile...</p>}

        {!loading && tab === "bookings" && (
          <div className="space-y-8">
            <section>
              <h2 className="font-headline text-[22px] mb-4">Upcoming bookings</h2>
              {upcoming.length === 0 ? <Empty title="No upcoming bookings" text="When you book an appointment, it will appear here." action={{ href: "/book", label: "Book appointment" }} /> : (
                <div className="grid gap-4">{upcoming.map((b) => <BookingCard key={b.id} b={b} />)}</div>
              )}
            </section>
            <section>
              <h2 className="font-headline text-[22px] mb-4">Past &amp; closed bookings</h2>
              {past.length === 0 ? <Empty title="No past bookings" text="Completed or cancelled appointments will be listed here." /> : (
                <div className="grid gap-4">{past.map((b) => <BookingCard key={b.id} b={b} />)}</div>
              )}
            </section>
          </div>
        )}

        {!loading && tab === "orders" && (
          <section>
            <h2 className="font-headline text-[22px] mb-4">Orders</h2>
            {orders.length === 0 ? <Empty title="No orders yet" text="When you place an order in the demo store, it will appear here." action={{ href: "/store", label: "Visit store" }} /> : (
              <div className="grid gap-4">
                {orders.map((o) => (
                  <div key={o.id} className="card-surface bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className="font-headline text-[18px]">{o.refNo}</p>
                        <StatusBadge status={o.status} />
                      </div>
                      <p className="text-[13px] text-muted">{new Date(o.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} • {o.fulfilment === "pickup" ? "Hospital Pickup" : "Home Delivery"} • ₹{formatPaise(o.total)}</p>
                      <p className="text-[13px] text-muted mt-1">{(o.items || []).map((i) => `${i.name} × ${i.quantity}`).join(", ")}</p>
                    </div>
                    <Link href={`/orders/${o.id}`} className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] border border-primary text-primary font-semibold hover:bg-primary-container/30 shrink-0">Track order</Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {!loading && tab === "prescriptions" && (
          <section>
            <h2 className="font-headline text-[22px] mb-2">Prescriptions &amp; reports</h2>
            <p className="text-[14px] text-muted mb-4">Sample files only. No real medical documents should be uploaded in demo mode.</p>
            {orders.filter((o) => o.prescription).length === 0 ? (
              <div className="card-surface bg-white p-6 text-center">
                <Upload size={28} className="text-primary mx-auto mb-3" aria-hidden="true" />
                <p className="font-semibold mb-1">No prescription uploads yet</p>
                <p className="text-[14px] text-muted">Prescription-required store orders will appear here with their review status.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {orders.filter((o) => o.prescription).map((o) => (
                  <Link key={o.id} href={`/orders/${o.id}`} className="card-surface bg-white p-4 flex flex-wrap items-center justify-between gap-3 hover:border-primary/40">
                    <div>
                      <p className="font-semibold text-[15px]">{o.prescription?.fileName}</p>
                      <p className="text-[13px] text-muted">Order {o.refNo} • Status: <span className="capitalize">{o.prescription?.status}</span></p>
                      {o.prescription?.reason && <p className="text-[13px] text-error mt-1">Reason: {o.prescription.reason}</p>}
                    </div>
                    <span className="min-h-[44px] inline-flex items-center px-4 rounded-[8px] border border-primary text-primary font-semibold text-[14px]">View order</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {!loading && tab === "details" && (
          <section className="card-surface bg-white p-5 md:p-6 max-w-[640px]">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-headline text-[20px]">Sample profile details</h2>
              {!editing && <button type="button" onClick={startEdit} className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-[8px] border border-border font-semibold text-[14px] hover:bg-surface-subtle"><Pencil size={15} aria-hidden="true" /> Edit</button>}
            </div>
            {saved && <p className="text-[14px] text-[#1a6a50] mb-4 flex items-center gap-2"><CheckCircle2 size={16} aria-hidden="true" /> Sample profile updated.</p>}
            {editing ? (
              <form onSubmit={saveEdit} className="space-y-4">
                <label className="block"><span className="block text-[14px] font-medium mb-1">Name</span><input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" /></label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="block text-[14px] font-medium mb-1">Age</span><input type="number" min={0} max={120} required value={draft.age} onChange={(e) => setDraft({ ...draft, age: e.target.value })} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" /></label>
                  <label className="block"><span className="block text-[14px] font-medium mb-1">Gender</span><select value={draft.gender} onChange={(e) => setDraft({ ...draft, gender: e.target.value })} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white"><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold">Save</button>
                  <button type="button" onClick={() => setEditing(false)} className="min-h-[48px] px-5 rounded-[8px] border border-border font-semibold">Cancel</button>
                </div>
              </form>
            ) : (
              <dl className="space-y-3 text-[15px]">
                <div><dt className="text-muted text-[13px]">Name</dt><dd className="font-medium">{active.name}</dd></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><dt className="text-muted text-[13px]">Age</dt><dd className="font-medium">{active.age}</dd></div>
                  <div><dt className="text-muted text-[13px]">Gender</dt><dd className="font-medium">{active.gender}</dd></div>
                </div>
                <div><dt className="text-muted text-[13px]">Relation</dt><dd className="font-medium">{active.relation}</dd></div>
                <div><dt className="text-muted text-[13px]">Mobile</dt><dd className="font-medium">Demo sample number (no real number)</dd></div>
              </dl>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function BookingCard({ b }: { b: ApiBooking }) {
  return (
    <div className="card-surface bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
        <div>
          <p className="font-headline text-[18px]">{b.refNo}</p>
          <p className="text-[13px] text-muted">{formatISTDateLong(new Date(b.startsAt))}, {formatISTTime(new Date(b.startsAt))}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-[12px] font-semibold capitalize ${b.status === "confirmed" ? "bg-primary-container text-on-primary-container" : b.status === "cancelled" ? "bg-error-container text-on-error-container" : "bg-surface-subtle text-muted border border-border"}`}>{b.status}</span>
      </div>
      <p className="text-[14px] text-on-background">{b.departmentName || "Department"} • {b.doctorName} • {b.visitType === "video" ? "Video consultation" : b.branchName || "In-clinic"}</p>
      {b.patientName && <p className="text-[13px] text-muted mt-1">Patient: {b.patientName}</p>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return <span className="px-2.5 py-0.5 rounded-full text-[12px] font-semibold bg-primary-container text-on-primary-container capitalize">{status.replace(/_/g, " ")}</span>;
}

function Empty({ title, text, action }: { title: string; text: string; action?: { href: string; label: string } }) {
  return (
    <div className="card-surface bg-surface-subtle p-6 text-center">
      <p className="font-semibold mb-1">{title}</p>
      <p className="text-[14px] text-muted mb-4">{text}</p>
      {action && <Link href={action.href} className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold">{action.label}</Link>}
    </div>
  );
}
