"use client";

import { useState } from "react";
import { FileText, Lock } from "lucide-react";
import {
  AdminHeader, AdminTable, StateBox, StatePreviewBar, StatusChip, useAdminList,
} from "@/components/admin/admin-ui";
import { useAdminRole } from "@/components/layout/admin-shell";
import { DEMO_DOCTORS } from "@/lib/demo-admin";

type PatientRow = {
  id: string; name: string; age: string; gender: string; mobile: string;
  doctorId: string; doctorName: string; department: string;
  visits: { refNo: string; startsAt: string; status: string; symptoms: string }[];
  report: string | null;
};

const fmt = (s: string) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export function PatientsView() {
  const role = useAdminRole();
  const [doctorId, setDoctorId] = useState("all");
  const [q, setQ] = useState("");
  const scope = role === "doctor" ? "demo-doc-1" : doctorId;
  const { items, loading, error, preview, setPreview, refresh } = useAdminList<PatientRow>(
    `/api/admin/patients?doctorId=${encodeURIComponent(scope)}`,
  );
  const filtered = items.filter((p) => !q.trim() || `${p.name} ${p.mobile} ${p.department}`.toLowerCase().includes(q.toLowerCase().trim()));
  const canSeeReports = role === "admin" || role === "doctor";

  return (
    <div>
      <AdminHeader title="Patient Details &amp; Reports" subtitle="Fictional demo patients derived from sample bookings — no real patient records." actions={<StatePreviewBar value={preview} onChange={setPreview} />} />
      {!canSeeReports && (
        <div className="card-surface bg-surface-subtle p-4 mb-4 flex items-start gap-2 text-[14px] text-muted"><Lock size={18} className="shrink-0 mt-0.5" /><span>Restricted Access: your demo role can view basic directory details only. Clinical notes and uploaded reports are restricted to Doctor and Admin roles.</span></div>
      )}
      {role === "doctor" && <p className="text-[13px] text-muted mb-4">Doctor scope (demo): showing assigned patients for {DEMO_DOCTORS[0].name}.</p>}

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {role !== "doctor" && (
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} aria-label="Filter by doctor scope" className="min-h-[44px] rounded-[8px] border border-border bg-white px-3 text-[14px]">
            <option value="all">All Patients (Admin / Reception)</option>
            {DEMO_DOCTORS.map((d) => <option key={d.id} value={d.id}>Doctor: {d.name}</option>)}
          </select>
        )}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sample patients" aria-label="Search patients" className="min-h-[44px] rounded-[8px] border border-border bg-white px-3 text-[14px] sm:w-[240px]" />
        <span className="text-[13px] text-muted">{filtered.length} patients</span>
      </div>

      {loading ? <StateBox state="loading" label="patient records" /> : error ? <StateBox state="error" label="patient records" onRetry={refresh} /> : (
        <AdminTable
          items={filtered}
          emptyLabel="sample patients"
          columns={[
            { key: "id", label: "Patient ID" }, { key: "name", label: "Dummy Name" },
            { key: "age", label: "Age / Gender" }, { key: "doctor", label: "Assigned Doctor" },
            { key: "dept", label: "Department" }, { key: "report", label: "Uploaded Report" },
          ]}
          renderRow={(p) => (
            <>
              <td className="px-4 py-2 font-semibold text-primary">{p.id}</td>
              <td className="px-4 py-2">{p.name}<div className="text-[12px] text-muted">{p.mobile} • {p.visits.length} visit(s)</div></td>
              <td className="px-4 py-2">{p.age} / {p.gender}</td>
              <td className="px-4 py-2">{p.doctorName}</td>
              <td className="px-4 py-2">{p.department}</td>
              <td className="px-4 py-2">{canSeeReports ? (p.report ? <span className="inline-flex items-center gap-1 text-[13px] text-primary"><FileText size={14} /> {p.report}</span> : "No report attached") : "Restricted"}</td>
            </>
          )}
          renderCard={(p) => (
            <div>
              <div className="flex items-start justify-between gap-2"><p className="font-semibold text-primary">{p.id} • {p.name}</p><span className="text-[12px] text-muted">{p.age} / {p.gender}</span></div>
              <p className="text-[13px] text-muted mt-1">{p.doctorName} • {p.department} • {p.visits.length} visit(s)</p>
              <p className="text-[13px] mt-1">{canSeeReports ? (p.report ? `Report: ${p.report} (sample)` : "No report attached") : "Reports restricted for this role"}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{p.visits.slice(0, 3).map((v, i) => <StatusChip key={i} status={`${v.refNo} · ${fmt(v.startsAt)} · ${v.status}`} />)}</div>
            </div>
          )}
        />
      )}
    </div>
  );
}
