"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [error, setError] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading"); setError("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not send message.");
      form.reset();
      setStatus("ok");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="card-surface p-5 md:p-6 bg-white space-y-4">
      <div>
        <h2 className="font-headline text-[22px] mb-1">Send an enquiry</h2>
        <p className="text-[14px] text-muted">We’ll use this to respond by phone. Demo mode: no real messages are sent.</p>
      </div>
      <label className="block">
        <span className="block text-[14px] font-medium mb-1">Full name <span className="text-error">*</span></span>
        <input name="name" required minLength={2} className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" placeholder="Your name" />
      </label>
      <label className="block">
        <span className="block text-[14px] font-medium mb-1">Mobile number <span className="text-error">*</span></span>
        <input name="mobile" required pattern="[0-9+\-\s]{8,15}" className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white" placeholder="e.g. 98XXXXXXXX" />
      </label>
      <label className="block">
        <span className="block text-[14px] font-medium mb-1">Branch</span>
        <select name="branch" className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white">
          <option value="Edappal">Edappal</option>
          <option value="Alathiyur">Alathiyur (details to confirm)</option>
        </select>
      </label>
      <label className="block">
        <span className="block text-[14px] font-medium mb-1">Message <span className="text-error">*</span></span>
        <textarea name="message" required minLength={5} rows={4} className="w-full px-3 py-3 rounded-[8px] border border-border bg-white min-h-[120px]" placeholder="How can we help?" />
      </label>
      {status === "error" && <p className="text-[14px] text-error" role="alert">{error}</p>}
      {status === "ok" && (
        <div className="flex gap-2 text-[14px] text-[#1a6a50] bg-[#edf7f2] border border-[#cfe7da] rounded-[8px] p-3">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Enquiry received (demo). In production this will notify the reception team.</span>
        </div>
      )}
      <button type="submit" disabled={status === "loading"} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a] disabled:opacity-60">
        <Send size={16} aria-hidden="true" /> {status === "loading" ? "Sending..." : "Send enquiry"}
      </button>
      <p className="text-[12px] text-muted">By submitting, you agree to be contacted about this enquiry. Do not include sensitive medical details.</p>
    </form>
  );
}
