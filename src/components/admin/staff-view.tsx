"use client";

import { useState } from "react";
import { MoreHorizontal, UserPlus } from "lucide-react";
import {
  AdminHeader, AdminNotice, AdminTable, ConfirmDialog, Drawer, Field, INPUT_CLASS,
  StateBox, StatePreviewBar, StatusChip, BTN_PRIMARY, BTN_OUTLINE, adminRequest, useAdminList,
} from "@/components/admin/admin-ui";
import type { DemoStaffMember } from "@/lib/demo-admin";
import { ROLE_ACCESS_MATRIX } from "@/lib/demo-admin";

export function StaffView() {
  const { items, loading, error, preview, setPreview, refresh } = useAdminList<DemoStaffMember>("/api/admin/staff");
  const [newOpen, setNewOpen] = useState(false);
  const [edit, setEdit] = useState<DemoStaffMember | null>(null);
  const [deactivate, setDeactivate] = useState<DemoStaffMember | null>(null);
  const [draft, setDraft] = useState({ name: "", mobile: "", role: "reception", branch: "Edappal" });
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");

  const create = async () => {
    setErr("");
    try {
      await adminRequest("/api/admin/staff", "POST", draft);
      setNotice("Demo staff account created. No PIN or password is used in Phase 1.");
      setNewOpen(false);
      setDraft({ name: "", mobile: "", role: "reception", branch: "Edappal" });
      refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  const update = async (id: string, payload: Record<string, unknown>, msg: string) => {
    setErr(""); setNotice("");
    try {
      await adminRequest("/api/admin/staff", "PATCH", { id, ...payload });
      setNotice(msg); setEdit(null); setDeactivate(null); refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  return (
    <div>
      <AdminHeader title="Staff &amp; Roles" subtitle="Demo staff numbers and roles only. Menu visibility is not security; no PIN or password is stored." actions={<StatePreviewBar value={preview} onChange={setPreview} />} />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}
      {err && <AdminNotice text={err} tone="error" onClose={() => setErr("")} />}

      {loading ? <StateBox state="loading" label="staff directory and role permissions" /> : error ? <StateBox state="error" label="staff directory" onRetry={refresh} /> : (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <p className="text-[14px] font-semibold">Active Staff Accounts · {items.length} accounts</p>
          <button type="button" onClick={() => setNewOpen(true)} className={BTN_PRIMARY}><UserPlus size={16} /> Add staff</button>
        </div>
      )}

      <AdminTable
        items={items}
        emptyLabel="staff accounts"
        columns={[{ key: "member", label: "Staff Member" }, { key: "role", label: "Role" }, { key: "branch", label: "Branch" }, { key: "status", label: "Status" }, { key: "actions", label: "Actions" }]}
        renderRow={(s) => (
          <>
            <td className="px-4 py-2"><span className="font-semibold">{s.name}</span><div className="text-[12px] text-muted">+91 {s.mobile}</div></td>
            <td className="px-4 py-2 capitalize">{s.role}</td>
            <td className="px-4 py-2">{s.branch}</td>
            <td className="px-4 py-2"><StatusChip status={s.status} /></td>
            <td className="px-4 py-2"><RowActions s={s} onEdit={() => setEdit(s)} onDeactivate={() => setDeactivate(s)} onReactivate={() => update(s.id, { status: "active" }, "Staff member reactivated.")} /></td>
          </>
        )}
        renderCard={(s) => (
          <div>
            <div className="flex items-start justify-between gap-2"><div><p className="font-semibold">{s.name}</p><p className="text-[12px] text-muted">+91 {s.mobile}</p></div><StatusChip status={s.status} /></div>
            <p className="text-[13px] mt-2 capitalize">{s.role} • {s.branch}</p>
            <div className="mt-3"><RowActions s={s} onEdit={() => setEdit(s)} onDeactivate={() => setDeactivate(s)} onReactivate={() => update(s.id, { status: "active" }, "Staff member reactivated.")} /></div>
          </div>
        )}
      />

      <section className="card-surface bg-white p-4 sm:p-5 mt-6">
        <h2 className="font-headline text-[18px] mb-1">Role Access Matrix</h2>
        <p className="text-[13px] text-muted mb-3">Read-only in Phase 1. Permissions are fixed in code and enforced on the server when authentication is added.</p>
        <div className="grid md:grid-cols-2 gap-3">
          {ROLE_ACCESS_MATRIX.map((r) => (
            <div key={r.role} className="rounded-[8px] border border-border p-3">
              <p className="font-semibold text-[15px]">{r.role}</p>
              <p className="text-[13px] text-primary mt-0.5">{r.menu}</p>
              <p className="text-[12px] text-muted mt-1">{r.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <Drawer open={newOpen} title="Add Staff Account" onClose={() => setNewOpen(false)}>
        <Field label="Full name" required><input className={INPUT_CLASS} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Sample staff name" /></Field>
        <Field label="Mobile number" required><input className={INPUT_CLASS} value={draft.mobile} onChange={(e) => setDraft({ ...draft, mobile: e.target.value })} placeholder="10-digit sample number" /></Field>
        <Field label="Role" required><select className={INPUT_CLASS} value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })}><option value="admin">Admin</option><option value="reception">Reception</option><option value="doctor">Doctor</option><option value="store">Store</option></select></Field>
        <Field label="Branch"><select className={INPUT_CLASS} value={draft.branch} onChange={(e) => setDraft({ ...draft, branch: e.target.value })}><option>Edappal</option><option>Alathiyur</option><option>All branches</option></select></Field>
        <p className="text-[12px] text-muted mb-3">Reset PIN is hidden for now. No staff PIN or password is collected in Phase 1.</p>
        <div className="flex gap-2"><button type="button" onClick={create} className={BTN_PRIMARY}>Create Account</button><button type="button" onClick={() => setNewOpen(false)} className={BTN_OUTLINE}>Cancel</button></div>
      </Drawer>

      <Drawer open={Boolean(edit)} title={`Edit ${edit?.name || ""}`} onClose={() => setEdit(null)}>
        {edit && (
          <>
            <Field label="Full name"><input className={INPUT_CLASS} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Role"><select className={INPUT_CLASS} value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as DemoStaffMember["role"] })}><option value="admin">Admin</option><option value="reception">Reception</option><option value="doctor">Doctor</option><option value="store">Store</option></select></Field>
            <Field label="Branch"><select className={INPUT_CLASS} value={edit.branch} onChange={(e) => setEdit({ ...edit, branch: e.target.value })}><option>Edappal</option><option>Alathiyur</option><option>All branches</option></select></Field>
            <button type="button" onClick={() => update(edit.id, { name: edit.name, role: edit.role, branch: edit.branch }, "Staff account updated.")} className={BTN_PRIMARY}>Save Changes</button>
          </>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deactivate)} title="Deactivate staff member"
        message={`Deactivate ${deactivate?.name}? They will lose access to Biyyam Admin until reactivated (demo only).`}
        confirmLabel="Confirm deactivate" destructive onCancel={() => setDeactivate(null)}
        onConfirm={() => deactivate && update(deactivate.id, { status: "inactive" }, "Staff member deactivated.")}
      />
    </div>
  );
}

function RowActions({ s, onEdit, onDeactivate, onReactivate }: { s: DemoStaffMember; onEdit: () => void; onDeactivate: () => void; onReactivate: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button type="button" onClick={() => setOpen((v) => !v)} className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[8px] border border-border hover:bg-surface-subtle" aria-label={`More actions for ${s.name}`} aria-expanded={open}><MoreHorizontal size={16} /></button>
      {open && (
        <div className="absolute right-0 z-20 mt-1 w-[160px] card-surface bg-white p-1 shadow-lg text-[13px]">
          <button type="button" onClick={() => { setOpen(false); onEdit(); }} className="w-full min-h-[40px] text-left px-3 rounded-[6px] hover:bg-surface-subtle">Edit</button>
          {s.status === "active" && <button type="button" onClick={() => { setOpen(false); onDeactivate(); }} className="w-full min-h-[40px] text-left px-3 rounded-[6px] text-error hover:bg-error-container/40">Deactivate</button>}
          {s.status === "inactive" && <button type="button" onClick={() => { setOpen(false); onReactivate(); }} className="w-full min-h-[40px] text-left px-3 rounded-[6px] hover:bg-surface-subtle">Reactivate</button>}
        </div>
      )}
    </div>
  );
}
