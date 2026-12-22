"use client";

import { useState } from "react";
import {
  AdminHeader, AdminNotice, Field, INPUT_CLASS, StateBox, StatePreviewBar,
  BTN_PRIMARY, BTN_OUTLINE, adminRequest, useAdminList,
} from "@/components/admin/admin-ui";
import type { DemoContentRow } from "@/lib/demo-admin";

export function ContentView() {
  const { items, extra, loading, error, preview, setPreview, refresh } = useAdminList<DemoContentRow>("/api/admin/content");
  const sections = (extra.sections as string[]) || [];
  const [section, setSection] = useState("all");
  const [rows, setRows] = useState<DemoContentRow[]>([]);
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");

  const filtered = section === "all" ? rows : rows.filter((r) => r.section === section);
  const startEdit = () => { setRows(items.map((r) => ({ ...r }))); setErr(""); };

  const publish = async () => {
    setErr(""); setNotice("");
    try {
      await adminRequest("/api/admin/content", "PATCH", { rows: rows.length ? rows : items });
      setNotice("Translations saved for English, Malayalam, and Tamil (demo preview).");
      refresh();
    } catch (e) { setErr((e as Error).message); }
  };

  return (
    <div>
      <AdminHeader title="Content &amp; Translations" subtitle="P1 preview: sample English, Malayalam and Tamil copy keys. Final text awaits hospital confirmation." actions={<StatePreviewBar value={preview} onChange={setPreview} />} />
      {notice && <AdminNotice text={notice} onClose={() => setNotice("")} />}
      {err && <AdminNotice text={err} tone="error" onClose={() => setErr("")} />}

      {loading ? <StateBox state="loading" label="website copy keys" /> : error ? <StateBox state="error" label="copy keys" onRetry={refresh} /> : (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="Page section" className={`${INPUT_CLASS} sm:w-[280px]`}>
              <option value="all">All sections</option>
              {sections.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="button" onClick={startEdit} className={BTN_OUTLINE}>Load copy keys</button>
            <button type="button" onClick={publish} className={`${BTN_PRIMARY} ml-auto`}>Publish Changes</button>
          </div>
          {filtered.length === 0 ? <StateBox state="empty" label="translation keys" /> : (
            <div className="card-surface bg-white overflow-x-auto">
              <table className="w-full text-[14px] min-w-[720px]">
                <thead><tr className="border-b border-border bg-surface-subtle text-left text-[12px] uppercase text-muted"><th className="p-3">Key</th><th className="p-3">English</th><th className="p-3">Malayalam (മലയാളം)</th><th className="p-3">Tamil (தமிழ்)</th></tr></thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.key} className="border-b border-border last:border-0 align-top h-[64px]">
                      <td className="p-3 font-mono text-[12px] text-muted">{r.key}</td>
                      {(["en", "ml", "ta"] as const).map((lang) => (
                        <td key={lang} className="p-2">
                          <textarea rows={2} aria-label={`${r.key} ${lang}`} className="w-full rounded-[8px] border border-border p-2 text-[13px]" value={rows.find((x) => x.key === r.key)?.[lang] ?? r[lang]}
                            onChange={(e) => setRows((prev) => prev.length ? prev.map((x) => x.key === r.key ? { ...x, [lang]: e.target.value } : x) : items.map((x) => ({ ...x, [lang]: x.key === r.key ? e.target.value : x[lang] })))} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
