"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarOff, Trash2 } from "lucide-react";
import {
  AdminHeader, AdminNotice, AdminTable, Field, INPUT_CLASS,
  StateBox, StatePreviewBar, StatusChip, BTN_PRIMARY, BTN_OUTLINE, adminRequest, useAdminList,
} from "@/components/admin/admin-ui";
import { useAdminRole } from "@/components/layout/admin-shell";
import { DEMO_DOCTORS, type DemoLeave } from "@/lib/demo-admin";

export function DoctorsView() {
  const role = useAdminRole();
  const { items, extra, loading, error, preview, setPreview, refresh } = useAdminList("/api/admin/doctors");
  const leaves = (extra.leaves as DemoLeave[]) || [];
  const [doctorId, setDoctorId] = useState("all");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [affected, setAffected] = useState<{ id: string; refNo: string; patientName: string }[]>([]);
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");
  const canEdit = role === "admin";

  const saveBlock = async () => {
    setErr(""); setNotice(""); setAffected([]);
    try {
      const res = await adminRequest("/api/admin/doctors", "POST", { doctorId, date, note });
      setNotice("Leave / holiday block saved. Booking slots for this date are now disabled.");
      setAffected(res.affectedBookings || []);
      setDate(""); setNote("");
      refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  const removeBlock = async (id: string) => {
    try { await adminRequest(`/api/admin/doctors?id=${encodeURIComponent(id)}`, "DELETE"); setNotice("Block removed."); refresh(); }
    catch (e) { setErr((e as Error).message); }
  };

  return (
    <div>
      <AdminHeader title="Doctors, Schedule &amp; Holidays" subtitle="Doctor names, qualifications and registrations are from the PRD. Experience remains blank until confirmed." actions={<StatePreviewBar value={preview} onChange={setPreview} />} />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}
      {err && <AdminNotice text={err} tone="error" onClose={() => setErr("")} />}
      {affected.length > 0 && (
        <div className="card-surface bg-[#fff3e8] border-[#f2dccb] p-4 mb-4">
          <p className="font-semibold text-[15px] text-accent">{affected.length} booking(s) are affected on this date. Please reschedule these patients:</p>
          <ul className="mt-2 space-y-1 text-[14px]">
            {affected.map((a) => <li key={a.id}><Link href={`/admin/bookings?reschedule=${encodeURIComponent(a.id)}`} className="text-primary font-semibold underline">{a.refNo} — {a.patientName} → Reschedule</Link></li>)}
          </ul>
        </div>
      )}

      {loading ? <StateBox state="loading" label="doctors and slots" /> : error ? <StateBox state="error" label="doctors and slots" onRetry={refresh} /> : (
        <AdminTable
          items={items.length ? DEMO_DOCTORS : []}
          emptyLabel="doctors"
          columns={[{ key: "doctor", label: "Doctor" }, { key: "branch", label: "Branch" }, { key: "days", label: "Days" }, { key: "slots", label: "Max Slots / Session" }, { key: "status", label: "Status" }]}
          renderRow={(d) => (
            <>
              <td className="px-4 py-2"><span className="font-semibold">{d.name}</span><div className="text-[12px] text-muted">{d.qualification} • {d.registration}</div></td>
              <td className="px-4 py-2">{d.branches}</td>
              <td className="px-4 py-2">{d.days}</td>
              <td className="px-4 py-2">{d.maxSlots} patients</td>
              <td className="px-4 py-2"><StatusChip status={d.status} /></td>
            </>
          )}
          renderCard={(d) => (
            <div>
              <p className="font-semibold">{d.name}</p>
              <p className="text-[13px] text-muted">{d.qualification} • {d.registration}</p>
              <p className="text-[13px] mt-2">{d.branches} • {d.days} • {d.maxSlots} patients/session</p>
            </div>
          )}
        />
      )}

      <section className="card-surface bg-white p-4 sm:p-5 mt-6">
        <h2 className="font-headline text-[18px] flex items-center gap-2 mb-3"><CalendarOff size={18} /> Add Doctor Leave or Hospital Holiday</h2>
        {canEdit ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <Field label="Doctor / Branch">
              <select className={INPUT_CLASS} value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                <option value="all">All Branches (Hospital Holiday)</option>
                {DEMO_DOCTORS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Date" required><input type="date" className={INPUT_CLASS} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
            <Field label="Note"><input className={INPUT_CLASS} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional sample note" /></Field>
            <button type="button" onClick={saveBlock} className={BTN_PRIMARY}>Save Block</button>
          </div>
        ) : <p className="text-[14px] text-muted">Only the Admin demo role can add leave or holiday blocks.</p>}

        {leaves.length > 0 && (
          <div className="mt-4 border-t border-border pt-3">
            <p className="text-[13px] font-semibold mb-2">Active blocks</p>
            <div className="grid gap-2">
              {leaves.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-border p-3 text-[13px]">
                  <span><strong>{l.date}</strong> • {l.doctorName} • {l.note}</span>
                  {canEdit && <button type="button" onClick={() => removeBlock(l.id)} className="min-h-[36px] inline-flex items-center gap-1 px-2.5 rounded-[8px] text-error border border-error" aria-label={`Remove block for ${l.date}`}><Trash2 size={14} /> Remove</button>}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
