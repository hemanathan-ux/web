"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserRound, Users, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { setDemoRole, type DemoRole } from "@/lib/demo-session";

const STAFF_ROLES: { id: DemoRole; label: string; desc: string }[] = [
  { id: "admin", label: "Admin", desc: "Full staff menu" },
  { id: "reception", label: "Reception", desc: "Bookings, inquiries and basic patient details" },
  { id: "doctor", label: "Doctor", desc: "Own schedule, bookings and patients" },
  { id: "store", label: "Store", desc: "Products, stock and orders" },
];

export function LoginChoices() {
  const router = useRouter();
  const [choice, setChoice] = useState<"patient" | "staff" | null>(null);
  const [role, setRole] = useState<DemoRole>("admin");

  useEffect(() => { setDemoRole(null); }, []);

  function patientLogin() {
    setDemoRole("patient");
    router.push("/profile");
  }
  function staffLogin() {
    setDemoRole(role);
    router.push("/admin");
  }

  return (
    <div className="container-page py-10 lg:py-16">
      <div className="max-w-[680px] mx-auto">
        <div className="text-center mb-8">
          <div className="h-14 w-14 rounded-full bg-primary-container text-primary mx-auto flex items-center justify-center mb-4"><ShieldCheck size={28} aria-hidden="true" /></div>
          <h1 className="font-headline text-on-background mb-2">Login</h1>
          <p className="text-[16px] text-muted leading-[1.8]">Choose how you want to continue in this demo. No mobile number, OTP, PIN or password is required.</p>
        </div>

        <div className="p-3 rounded-[8px] bg-[#eef3ff] border border-[#cbd9f7] text-[#1a3d7a] text-[13px] mb-6 flex gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Demo mode: role selection only filters which menu items appear. It is <strong>not</strong> authentication or security. Do not use real patient data.</span>
        </div>

        {choice === null && (
          <div className="grid gap-4 sm:grid-cols-2">
            <button type="button" onClick={() => setChoice("patient")} className="card-surface bg-white p-6 text-left hover:border-primary transition-colors focus-visible:outline focus-visible:outline-3 focus-visible:outline-focus">
              <div className="h-12 w-12 rounded-full bg-primary-container text-primary flex items-center justify-center mb-4"><UserRound size={24} aria-hidden="true" /></div>
              <h2 className="font-headline text-[20px] mb-2">Patient</h2>
              <p className="text-[14px] text-muted leading-[1.7] mb-4">View the sample patient profile, bookings, orders and prescriptions.</p>
              <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-primary">Continue <ArrowRight size={16} aria-hidden="true" /></span>
            </button>
            <button type="button" onClick={() => setChoice("staff")} className="card-surface bg-white p-6 text-left hover:border-primary transition-colors focus-visible:outline focus-visible:outline-3 focus-visible:outline-focus">
              <div className="h-12 w-12 rounded-full bg-[#ffdbcb] text-accent flex items-center justify-center mb-4"><Users size={24} aria-hidden="true" /></div>
              <h2 className="font-headline text-[20px] mb-2">Staff</h2>
              <p className="text-[14px] text-muted leading-[1.7] mb-4">Open the staff portal with a demo role (Admin, Reception, Doctor or Store).</p>
              <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-primary">Choose role <ArrowRight size={16} aria-hidden="true" /></span>
            </button>
          </div>
        )}

        {choice === "patient" && (
          <div className="card-surface bg-white p-6 space-y-5">
            <div>
              <h2 className="font-headline text-[22px] mb-1">Patient profile</h2>
              <p className="text-[14px] text-muted">You will open the sample patient profile. Bookings and orders made in this demo appear there.</p>
            </div>
            <div className="p-3 rounded-[8px] bg-primary-container/25 border border-[#b7dfc9] text-[14px] flex gap-2">
              <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>Fictional sample patient only. Report/prescription uploads accept sample files only.</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={patientLogin} className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]">Go to Patient Profile <ArrowRight size={16} aria-hidden="true" /></button>
              <button type="button" onClick={() => setChoice(null)} className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] border border-border font-semibold hover:bg-surface-subtle">Back</button>
            </div>
          </div>
        )}

        {choice === "staff" && (
          <div className="card-surface bg-white p-6 space-y-5">
            <div>
              <h2 className="font-headline text-[22px] mb-1">Choose a demo staff role</h2>
              <p className="text-[14px] text-muted">This only controls which menu items are shown. It is not security.</p>
            </div>
            <fieldset>
              <legend className="sr-only">Staff role</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {STAFF_ROLES.map((r) => (
                  <button key={r.id} type="button" onClick={() => setRole(r.id)} aria-pressed={role === r.id} className={`text-left min-h-[68px] p-4 rounded-[10px] border-2 transition-colors ${role === r.id ? "border-primary bg-primary-container/20" : "border-border hover:border-primary/40"}`}>
                    <span className="block font-semibold text-on-background">{r.label}</span>
                    <span className="block text-[12px] text-muted mt-0.5">{r.desc}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={staffLogin} className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]">Continue to Staff Portal <ArrowRight size={16} aria-hidden="true" /></button>
              <button type="button" onClick={() => setChoice(null)} className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] border border-border font-semibold hover:bg-surface-subtle">Back</button>
            </div>
          </div>
        )}

        <p className="text-center text-[14px] text-muted mt-8">
          Just browsing? <Link href="/" className="text-primary font-semibold hover:underline">Return to Home</Link>
        </p>
      </div>
    </div>
  );
}
