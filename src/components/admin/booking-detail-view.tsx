"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, FileText, Lock, MessageCircle, Phone } from "lucide-react";
import {
  AdminHeader, AdminNotice, ConfirmDialog, StateBox, BTN_DANGER, BTN_OUTLINE, BTN_PRIMARY, adminRequest,
} from "@/components/admin/admin-ui";
import { useAdminRole } from "@/components/layout/admin-shell";
import type { DemoBooking } from "@/lib/demo-store";

type Detail = {
  booking: DemoBooking;
  reports: { fileName: string; note: string }[];
  reportsRestricted: boolean;
};

const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const fmtTime = (s: string) => new Date(s).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function BookingDetailView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const role = useAdminRole();
  const [data, setData] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState(false);

  const load = () => {
    setLoading(true); setError("");
    fetch(`/api/admin/bookings/${encodeURIComponent(id)}?role=${role}`, { cache: "no-store" })
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); setData(d); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { if (id) load(); }, [id, role]);

  const act = async (action: string, msg: string) => {
    setError("");
    try {
      await adminRequest("/api/admin/bookings", "PATCH", { id: data?.booking.id || id, action });
      setNotice(msg);
      setConfirm(false);
      load();
    } catch (e) { setError((e as Error).message); }
  };

  if (loading) return <StateBox state="loading" label="patient booking details" />;
  if (error || !data) return <div><StateBox state="error" label="booking details" onRetry={load} />{error && <p className="text-[13px] text-error mt-2 text-center">{error}</p>}</div>;

  const b = data.booking;
  const wa = `https://wa.me/91${b.mobile}?text=${encodeURIComponent(`Hello, regarding your Biyyam appointment ${b.refNo}.`)}`;
  return (
    <div className="max-w-[760px]">
      <Link href="/admin/bookings" className="inline-flex items-center gap-1 text-[14px] text-primary font-semibold mb-3"><ArrowLeft size={16} /> Bookings</Link>
      <AdminHeader title={b.refNo} subtitle="Demo booking detail — sample patient only." actions={<span className="capitalize text-[13px] font-semibold px-3 py-1 rounded-full bg-surface-subtle border border-border">{b.status}</span>} />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}

      <section className="card-surface bg-white p-5 mb-4">
        <h2 className="font-headline text-[20px]">{b.patientName}</h2>
        <p className="text-[13px] text-muted">{b.age} • {b.gender} • {b.mobile}</p>
        <div className="grid grid-cols-2 gap-3 mt-4 text-[14px]">
          <div><p className="text-[12px] text-muted">Date &amp; Time</p><p className="font-semibold">{fmtDate(b.startsAt)}, {fmtTime(b.startsAt)}</p></div>
          <div><p className="text-[12px] text-muted">Branch</p><p className="font-semibold">{b.branchName}</p></div>
          <div><p className="text-[12px] text-muted">Doctor</p><p className="font-semibold">{b.doctorName}</p></div>
          <div><p className="text-[12px] text-muted">Department</p><p className="font-semibold">{b.departmentName}</p></div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <a href={`tel:${b.mobile}`} className={BTN_OUTLINE}><Phone size={16} /> Call</a>
          <a href={wa} target="_blank" rel="noopener noreferrer" className={BTN_OUTLINE}><MessageCircle size={16} /> WhatsApp</a>
        </div>
      </section>

      <section className="card-surface bg-white p-5 mb-4">
        <h2 className="font-headline text-[18px] mb-2 flex items-center gap-2"><FileText size={18} /> Reports &amp; Notes</h2>
        {data.reportsRestricted ? (
          <div className="rounded-[8px] bg-surface-subtle p-4 flex gap-2 text-[14px] text-muted"><Lock size={18} className="shrink-0" /><span>Patient clinical reports are restricted to Doctor and Admin roles in demo mode.</span></div>
        ) : (
          <>
            <p className="text-[14px] text-muted">{b.symptoms || "No sample visit notes recorded."}</p>
            {data.reports.map((r, i) => <div key={i} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-border p-3"><div><p className="font-semibold text-[14px]">{r.fileName}</p><p className="text-[12px] text-muted">{r.note}</p></div><span className="text-[13px] text-primary font-semibold">Sample only</span></div>)}
          </>
        )}
      </section>

      <div className="flex flex-wrap gap-2">
        {b.status === "pending" && <button type="button" className={BTN_PRIMARY} onClick={() => act("approve", "Booking approved.")}>Approve</button>}
        {b.status === "confirmed" && <button type="button" className={BTN_PRIMARY} onClick={() => act("complete", "Booking marked completed.")}>Mark Completed</button>}
        <button type="button" className={BTN_OUTLINE} onClick={() => router.push(`/admin/bookings?reschedule=${encodeURIComponent(b.id)}`)}><CalendarDays size={16} /> Reschedule</button>
        {b.status !== "cancelled" && <button type="button" className={BTN_DANGER} onClick={() => setConfirm(true)}>Cancel Booking</button>}
      </div>

      <ConfirmDialog open={confirm} title="Confirm cancelling" message={`Cancel booking ${b.refNo} and free the slot?`} confirmLabel="Yes, Cancel" destructive onCancel={() => setConfirm(false)} onConfirm={() => act("cancel", `Booking ${b.refNo} cancelled.`)} />
    </div>
  );
}
