"use client";

import { useState } from "react";
import { MoreHorizontal, Phone } from "lucide-react";
import {
  AdminHeader, AdminNotice, AdminTable, StateBox, StatePreviewBar, StatusChip, adminRequest, useAdminList,
} from "@/components/admin/admin-ui";
import type { DemoInquiry } from "@/lib/demo-admin";

const fmtDate = (s: string) => new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function InquiriesView() {
  const { items, loading, error, preview, setPreview, refresh } = useAdminList<DemoInquiry>("/api/admin/inquiries");
  const [status, setStatus] = useState("all");
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");

  const filtered = items.filter((i) => status === "all" || i.status === status);
  const markResolved = async (id: string) => {
    setErr(""); setNotice("");
    try {
      await adminRequest("/api/admin/inquiries", "PATCH", { id, status: "resolved" });
      setNotice("Inquiry marked resolved.");
      refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  return (
    <div>
      <AdminHeader title="Patient Inquiries" subtitle="Callback list from the Contact page (sample data only)." actions={<StatePreviewBar value={preview} onChange={setPreview} />} />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}
      {err && <AdminNotice text={err} tone="error" onClose={() => setErr("")} />}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {["all", "new", "resolved"].map((s) => <button key={s} type="button" onClick={() => setStatus(s)} className={`min-h-[44px] px-3 rounded-[8px] border text-[13px] font-semibold capitalize ${status === s ? "bg-primary text-white border-primary" : "bg-white border-border"}`}>{s === "all" ? "All Statuses" : s}</button>)}
      </div>

      {loading ? <StateBox state="loading" label="inquiries" /> : error ? <StateBox state="error" label="inquiries" onRetry={refresh} /> : (
        <AdminTable
          items={filtered}
          emptyLabel="inquiries matching your filter"
          columns={[
            { key: "id", label: "ID" }, { key: "sender", label: "Sender (Dummy)" },
            { key: "topic", label: "Branch / Topic" }, { key: "message", label: "Message" },
            { key: "received", label: "Received" }, { key: "status", label: "Status" }, { key: "actions", label: "Actions" },
          ]}
          renderRow={(i) => (
            <>
              <td className="px-4 py-2 font-semibold text-primary">{i.id}</td>
              <td className="px-4 py-2">{i.name}<div className="text-[12px] text-muted">+91 {i.mobile}</div></td>
              <td className="px-4 py-2">{i.branch || "General"}</td>
              <td className="px-4 py-2 max-w-[320px]">{i.message}</td>
              <td className="px-4 py-2 text-[13px] text-muted whitespace-nowrap">{fmtDate(i.createdAt)}</td>
              <td className="px-4 py-2"><StatusChip status={i.status} /></td>
              <td className="px-4 py-2"><RowActions i={i} onResolve={() => markResolved(i.id)} /></td>
            </>
          )}
          renderCard={(i) => (
            <div>
              <div className="flex items-start justify-between gap-2"><p className="font-semibold text-primary">{i.id} • {i.name}</p><StatusChip status={i.status} /></div>
              <p className="text-[13px] text-muted mt-1">{i.branch || "General"} • +91 {i.mobile} • {fmtDate(i.createdAt)}</p>
              <p className="text-[14px] mt-2">{i.message}</p>
              <div className="mt-3"><RowActions i={i} onResolve={() => markResolved(i.id)} /></div>
            </div>
          )}
        />
      )}
    </div>
  );
}

function RowActions({ i, onResolve }: { i: DemoInquiry; onResolve: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-1.5">
      <a href={`tel:${i.mobile}`} className="min-h-[36px] inline-flex items-center gap-1 px-2.5 rounded-[8px] border border-primary text-primary text-[12px] font-semibold"><Phone size={14} /> Call</a>
      <div className="relative">
        <button type="button" onClick={() => setOpen((v) => !v)} className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[8px] border border-border hover:bg-surface-subtle" aria-label={`More actions for ${i.id}`} aria-expanded={open}><MoreHorizontal size={16} /></button>
        {open && i.status !== "resolved" && (
          <div className="absolute right-0 z-20 mt-1 w-[160px] card-surface bg-white p-1 shadow-lg text-[13px]">
            <button type="button" onClick={() => { setOpen(false); onResolve(); }} className="w-full min-h-[40px] text-left px-3 rounded-[6px] hover:bg-surface-subtle">Mark resolved</button>
          </div>
        )}
      </div>
    </div>
  );
}
