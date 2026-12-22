"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, UserRound } from "lucide-react";
import { AdminHeader } from "@/components/admin/admin-ui";
import { useAdminRole } from "@/components/layout/admin-shell";
import { ROLE_MENU, setDemoRole } from "@/lib/demo-session";

const LINKS = [
  { href: "/admin/doctors", menu: "doctors", label: "Doctors & Slots / Leave" },
  { href: "/admin/patients", menu: "patients", label: "Patients & Reports" },
  { href: "/admin/inquiries", menu: "inquiries", label: "Inquiries" },
  { href: "/admin/content", menu: "content", label: "Content & Translations" },
  { href: "/admin/staff", menu: "staff", label: "Staff & Roles" },
];

export function MoreView() {
  const role = useAdminRole();
  const router = useRouter();
  const allowed = ROLE_MENU[role];
  const logout = () => { setDemoRole(null); router.push("/login"); };

  return (
    <div className="max-w-[680px]">
      <AdminHeader title="More" subtitle={`Demo role: ${role} (menu filter only, not security).`} />
      <div className="card-surface bg-white p-4 mb-4 flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-primary-container flex items-center justify-center text-primary"><UserRound size={20} /></div>
        <div><p className="font-semibold">Dummy Staff Account</p><p className="text-[13px] text-muted">Edappal &amp; Alathiyur • Demo mode</p></div>
      </div>
      <div className="card-surface bg-white divide-y divide-border overflow-hidden">
        {LINKS.filter((l) => allowed.includes(l.menu)).map((l) => (
          <Link key={l.href} href={l.href} className="min-h-[56px] px-4 flex items-center justify-between gap-3 hover:bg-surface-subtle">
            <span className="font-medium text-[15px]">{l.label}</span><ChevronRight size={18} className="text-muted" />
          </Link>
        ))}
        <button type="button" onClick={logout} className="w-full min-h-[56px] px-4 flex items-center justify-between gap-3 text-error hover:bg-error-container/40">
          <span className="flex items-center gap-2 font-medium text-[15px]"><LogOut size={18} /> Log Out / Switch role</span><ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
