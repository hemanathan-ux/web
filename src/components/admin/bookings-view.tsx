"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MoreHorizontal, Plus, RefreshCw } from "lucide-react";
import {
  AdminHeader, AdminNotice, AdminTable, ConfirmDialog, Drawer, Field, INPUT_CLASS,
  StateBox, StatePreviewBar, StatusChip, BTN_PRIMARY, BTN_OUTLINE, BTN_DANGER, adminRequest, useAdminList,
} from "@/components/admin/admin-ui";
import { useAdminRole } from "@/components/layout/admin-shell";
import { istDateKey } from "@/lib/booking";
import type { DemoBooking } from "@/lib/demo-store";

type SlotOption = { id: string; doctorName: string; branchName: string; startsAt: string; available: number };

const fmtTime = (s: string) => new Date(s).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const fmtDay = (s: string) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export function BookingsView() {
  const role = useAdminRole();
  const [q, setQ] = useState("");
  const [date, setDate] = useState("");
  const [branch, setBranch] = useState("all");
  const [status, setStatus] = useState("all");
  const [days, setDays] = useState<{ key: string; label: string }[]>([]);
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");
  const [selected, setSelected] = useState<DemoBooking | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; refNo: string } | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [resched, setResched] = useState<DemoBooking | null>(null);
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [form, setForm] = useState({ patientName: "", age: "", gender: "Female", mobile: "", symptoms: "", slotId: "" });

  useEffect(() => {
    const now = new Date();
    const ist = new Date(now.getTime() + 330 * 60 * 1000);
    const y = ist.getUTCFullYear(), m = ist.getUTCMonth(), d = ist.getUTCDate();
    const list = Array.from({ length: 4 }, (_, i) => {
      const day = new Date(Date.UTC(y, m, d + i));
      return {
        key: `${day.getUTCFullYear()}-${String(day.getUTCMonth() + 1).padStart(2, "0")}-${String(day.getUTCDate()).padStart(2, "0")}`,
        label: i === 0 ? "Today" : day.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
      };
    });
    setDays(list);
    setDate(list[0].key);
  }, []);

  const qs = useMemo(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (date) p.set("date", date);
    if (branch !== "all") p.set("branch", branch);
    if (status !== "all") p.set("status", status);
    return p.toString();
  }, [q, date, branch, status]);

  const { items, loading, error, preview, setPreview, refresh } = useAdminList<DemoBooking>(`/api/admin/bookings?${qs}`);
  const fullList = useAdminList<DemoBooking>("/api/admin/bookings?status=all&branch=all");

  // Open reschedule directly when linked from the Leave & Holidays prompt.
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("reschedule");
    if (!target || fullList.loading) return;
    const b = fullList.items.find((x) => x.id === target || x.refNo === target);
    if (b) { setResched(b); setDate(""); window.history.replaceState(null, "", "/admin/bookings"); }
  }, [fullList.loading, fullList.items]);

  useEffect(() => {
    if (!date) return;
    fetch(`/api/booking/slots?date=${date}&visitType=in_clinic&branchId=demo-branch-edappal`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setSlots((d.slots || []).filter((s: SlotOption) => s.available > 0).slice(0, 24)))
      .catch(() => setSlots([]));
  }, [date, newOpen, resched]);

  const run = async (id: string, payload: Record<string, unknown>, okMsg: string) => {
    setErr(""); setNotice("");
    try {
      await adminRequest("/api/admin/bookings", "PATCH", { id, ...payload });
      setNotice(okMsg);
      setConfirm(null); setResched(null); setSelected(null);
      refresh(); fullList.refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  const saveNew = async () => {
    setErr("");
    try {
      const res = await adminRequest("/api/admin/bookings", "POST", form);
      setNewOpen(false);
      setForm({ patientName: "", age: "", gender: "Female", mobile: "", symptoms: "", slotId: "" });
      setNotice(`Booking ${res.booking.refNo} created.`);
      refresh(); fullList.refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  const all = fullList.items;
  const stats = [
    { label: "Total Queue", value: all.length },
    { label: "Pending Approval", value: all.filter((b) => b.status === "pending").length },
    { label: "Confirmed", value: all.filter((b) => b.status === "confirmed").length },
    { label: "Completed", value: all.filter((b) => b.status === "completed").length },
  ];

  if (role === "store") return <StateBox state="empty" label="bookings for this role" />;

  return (
    <div>
      <AdminHeader
        title="Appointment Bookings"
        subtitle="Demo mode — fictional patients only. Role controls menu visibility, not security."
        actions={<StatePreviewBar value={preview} onChange={setPreview} />}
      />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}
      {err && <AdminNotice text={err} tone="error" onClose={() => setErr("")} />}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {stats.map((s) => <div key={s.label} className="card-surface bg-white p-4"><p className="text-[12px] text-muted">{s.label}</p><p className="font-headline text-[26px]">{s.value}</p></div>)}
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {days.map((d) => <button key={d.key} type="button" onClick={() => setDate(d.key)} className={`min-h-[44px] px-3 rounded-[8px] border text-[13px] font-semibold ${date === d.key ? "bg-primary text-white border-primary" : "bg-white border-border hover:bg-surface-subtle"}`}>{d.label}</button>)}
        </div>
        <button type="button" onClick={() => setDate("")} className={`min-h-[44px] px-3 rounded-[8px] border text-[13px] font-semibold ${date === "" ? "bg-primary text-white border-primary" : "bg-white border-border"}`}>All dates</button>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bookings" aria-label="Search bookings" className={`${INPUT_CLASS} sm:w-[220px]`} />
        <select value={branch} onChange={(e) => setBranch(e.target.value)} aria-label="Branch filter" className={`${INPUT_CLASS} sm:w-[150px]`}>
          <option value="all">All Branches</option><option value="Edappal">Edappal</option><option value="Alathiyur">Alathiyur</option><option value="Video consultation">Video</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status filter" className={`${INPUT_CLASS} sm:w-[140px]`}>
          <option value="all">All</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
        </select>
        <button type="button" onClick={() => { setNewOpen(true); setErr(""); }} className={BTN_PRIMARY}><Plus size={16} /> New booking</button>
      </div>

      {loading ? <StateBox state="loading" label="bookings" /> : error ? <StateBox state="error" label="bookings" onRetry={refresh} /> : (
        <div className={items.length ? "grid xl:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start" : ""}>
          <AdminTable
            items={items}
            emptyLabel="bookings matching your filters"
            columns={[
              { key: "ref", label: "Ref & Slot" },
              { key: "patient", label: "Patient" },
              { key: "doctor", label: "Doctor & Branch" },
              { key: "status", label: "Status" },
              { key: "actions", label: "Action" },
            ]}
            renderRow={(b) => (
              <>
                <td className="px-4 py-2"><button type="button" onClick={() => setSelected(b)} className="text-left font-semibold text-primary hover:underline">{b.refNo}</button><div className="text-[12px] text-muted">{fmtDay(b.startsAt)}, {fmtTime(b.startsAt)}</div></td>
                <td className="px-4 py-2">{b.patientName}<div className="text-[12px] text-muted">{b.mobile}</div></td>
                <td className="px-4 py-2">{b.doctorName}<div className="text-[12px] text-muted">{b.departmentName} • {b.branchName}</div></td>
                <td className="px-4 py-2"><StatusChip status={b.status} /></td>
                <td className="px-4 py-2"><RowActions b={b} onApprove={() => run(b.id, { action: "approve" }, "Booking approved.")} onComplete={() => run(b.id, { action: "complete" }, "Booking marked completed.")} onReschedule={() => setResched(b)} onCancel={() => setConfirm({ id: b.id, refNo: b.refNo })} onSelect={() => setSelected(b)} /></td>
              </>
            )}
            renderCard={(b) => (
              <div>
                <div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-primary">{b.refNo} <span className="text-on-background font-normal">• {fmtTime(b.startsAt)}</span></p><p className="text-[13px] text-muted">{fmtDay(b.startsAt)} • {b.branchName}</p></div><StatusChip status={b.status} /></div>
                <p className="font-semibold mt-2">{b.patientName}</p>
                <p className="text-[13px] text-muted">{b.doctorName} • {b.departmentName} • {b.mobile}</p>
                <div className="flex flex-wrap gap-2 mt-3"><RowActions b={b} onApprove={() => run(b.id, { action: "approve" }, "Booking approved.")} onComplete={() => run(b.id, { action: "complete" }, "Booking marked completed.")} onReschedule={() => setResched(b)} onCancel={() => setConfirm({ id: b.id, refNo: b.refNo })} onSelect={() => { window.location.href = `/admin/bookings/${b.id}`; }} /></div>
              </div>
            )}
          />
          {selected && items.length > 0 && (
            <aside className="hidden xl:block card-surface bg-white p-4 sticky top-4">
              <div className="flex items-start justify-between gap-2 mb-3"><h2 className="font-headline text-[18px]">{selected.refNo}</h2><StatusChip status={selected.status} /></div>
              <p className="font-semibold">{selected.patientName}</p>
              <p className="text-[13px] text-muted">{selected.age} • {selected.gender} • {selected.mobile}</p>
              <div className="mt-3 text-[13px] grid gap-1">
                <p><span className="text-muted">Slot:</span> {fmtDay(selected.startsAt)}, {fmtTime(selected.startsAt)}</p>
                <p><span className="text-muted">Doctor:</span> {selected.doctorName}</p>
                <p><span className="text-muted">Department:</span> {selected.departmentName}</p>
                <p><span className="text-muted">Branch:</span> {selected.branchName}</p>
                {selected.symptoms && <p><span className="text-muted">Visit notes:</span> {selected.symptoms}</p>}
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <a href={`tel:${selected.mobile}`} className={BTN_OUTLINE}>Call</a>
                <Link href={`/admin/bookings/${selected.id}`} className={BTN_OUTLINE}>Full detail</Link>
              </div>
            </aside>
          )}
        </div>
      )}

      <ConfirmDialog open={Boolean(confirm)} title="Confirm cancelling" message={`Cancel booking ${confirm?.refNo} and free the time slot? Mock notification will be logged.`} confirmLabel="Yes, Cancel" destructive onCancel={() => setConfirm(null)} onConfirm={() => confirm && run(confirm.id, { action: "cancel" }, `Booking ${confirm.refNo} cancelled.`)} />

      <Drawer open={newOpen} title="New Booking" onClose={() => setNewOpen(false)}>
        <div className="space-y-1">
          <Field label="Patient name" required><input className={INPUT_CLASS} value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} placeholder="Sample patient name" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Age" required><input className={INPUT_CLASS} type="number" min={0} max={120} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} /></Field>
            <Field label="Gender" required><select className={INPUT_CLASS} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}><option>Female</option><option>Male</option><option>Other</option></select></Field>
          </div>
          <Field label="Mobile number" required><input className={INPUT_CLASS} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="10-digit sample number" /></Field>
          <Field label="Time slot" required>
            <select className={INPUT_CLASS} value={form.slotId} onChange={(e) => setForm({ ...form, slotId: e.target.value })}>
              <option value="">Select an available slot</option>
              {slots.map((s) => <option key={s.id} value={s.id}>{fmtDay(s.startsAt)}, {fmtTime(s.startsAt)} • {s.doctorName} • {s.branchName}</option>)}
            </select>
          </Field>
          <Field label="Visit notes"><textarea className={INPUT_CLASS} rows={3} value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} placeholder="Sample notes only — no real health information" /></Field>
          <div className="flex gap-2 pt-2"><button type="button" onClick={saveNew} className={BTN_PRIMARY}>Save Booking</button><button type="button" onClick={() => setNewOpen(false)} className={BTN_OUTLINE}>Close</button></div>
        </div>
      </Drawer>

      <Drawer open={Boolean(resched)} title="Reschedule Booking" onClose={() => setResched(null)}>
        <p className="text-[14px] text-muted mb-3">Pick a new time slot for {resched?.refNo} ({resched?.patientName}).</p>
        <select className={INPUT_CLASS} id="resched-slot" defaultValue="">
          <option value="">Select a slot</option>
          {slots.map((s) => <option key={s.id} value={s.id}>{fmtDay(s.startsAt)}, {fmtTime(s.startsAt)} • {s.doctorName} • {s.branchName}</option>)}
        </select>
        <div className="flex gap-2 mt-4">
          <button type="button" className={BTN_PRIMARY} onClick={() => {
            const slotId = (document.getElementById("resched-slot") as HTMLSelectElement)?.value;
            if (resched && slotId) run(resched.id, { action: "reschedule", slotId }, "Booking rescheduled.");
            else setErr("Please choose a new slot.");
          }}>Update Slot</button>
          <button type="button" className={BTN_OUTLINE} onClick={() => setResched(null)}>Cancel</button>
        </div>
      </Drawer>
    </div>
  );
}

function RowActions({ b, onApprove, onComplete, onReschedule, onCancel, onSelect }: {
  b: DemoBooking; onApprove: () => void; onComplete: () => void; onReschedule: () => void; onCancel: () => void; onSelect: () => void;
}) {
  const [menu, setMenu] = useState(false);
  return (
    <div className="flex items-center gap-1.5">
      {b.status === "pending" && <button type="button" onClick={onApprove} className="min-h-[36px] px-2.5 rounded-[8px] border border-primary text-primary text-[12px] font-semibold">Approve</button>}
      {b.status === "confirmed" && <button type="button" onClick={onComplete} className="min-h-[36px] px-2.5 rounded-[8px] border border-primary text-primary text-[12px] font-semibold">Complete</button>}
      <div className="relative">
        <button type="button" onClick={() => setMenu((v) => !v)} className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[8px] border border-border hover:bg-surface-subtle" aria-label={`More actions for ${b.refNo}`} aria-expanded={menu}><MoreHorizontal size={16} /></button>
        {menu && (
          <div className="absolute right-0 z-20 mt-1 w-[170px] card-surface bg-white p-1 shadow-lg text-[13px]">
            <button type="button" onClick={() => { setMenu(false); onSelect(); }} className="w-full min-h-[40px] text-left px-3 rounded-[6px] hover:bg-surface-subtle">View details</button>
            <button type="button" onClick={() => { setMenu(false); onReschedule(); }} className="w-full min-h-[40px] text-left px-3 rounded-[6px] hover:bg-surface-subtle">Reschedule</button>
            {b.status !== "cancelled" && <button type="button" onClick={() => { setMenu(false); onCancel(); }} className="w-full min-h-[40px] text-left px-3 rounded-[6px] text-error hover:bg-error-container/40">Cancel booking</button>}
          </div>
        )}
      </div>
    </div>
  );
}
