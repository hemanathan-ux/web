"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import {
  LayoutDashboard, CalendarDays, Users, UserRound, Package, ShoppingBag,
  MessageSquare, FileText, Shield, MoreHorizontal, LogOut, Menu, X, Stethoscope
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { BrandLogo } from "@/components/layout/brand-logo";
import { getDemoRole, ROLE_MENU, type DemoRole } from "@/lib/demo-session";

const NAV: { href: string; key: string; icon: typeof LayoutDashboard; menu: string; exact?: boolean }[] = [
  { href: "/admin", key: "admin.dashboard", icon: LayoutDashboard, menu: "dashboard", exact: true },
  { href: "/admin/bookings", key: "admin.bookings", icon: CalendarDays, menu: "bookings" },
  { href: "/admin/doctors", key: "admin.doctors", icon: Stethoscope, menu: "doctors" },
  { href: "/admin/patients", key: "admin.patients", icon: UserRound, menu: "patients" },
  { href: "/admin/products", key: "admin.products", icon: Package, menu: "products" },
  { href: "/admin/orders", key: "admin.orders", icon: ShoppingBag, menu: "orders" },
  { href: "/admin/inquiries", key: "admin.inquiries", icon: MessageSquare, menu: "inquiries" },
  { href: "/admin/content", key: "admin.content", icon: FileText, menu: "content" },
  { href: "/admin/staff", key: "admin.staff", icon: Shield, menu: "staff" },
];

const MOBILE_NAV: { href: string; key: string; icon: typeof LayoutDashboard; menu: string; exact?: boolean }[] = [
  { href: "/admin", key: "admin.dashboard", icon: LayoutDashboard, menu: "dashboard", exact: true },
  { href: "/admin/bookings", key: "admin.bookings", icon: CalendarDays, menu: "bookings" },
  { href: "/admin/orders", key: "admin.orders", icon: ShoppingBag, menu: "orders" },
  { href: "/admin/products", key: "admin.products", icon: Package, menu: "products" },
  { href: "/admin/more", key: "admin.more", icon: MoreHorizontal, menu: "more" },
];

export const AdminRoleContext = createContext<DemoRole>("admin");
export function useAdminRole() {
  return useContext(AdminRoleContext);
}

const ROLE_LABEL: Record<DemoRole, string> = {
  admin: "Admin (sample)",
  reception: "Reception (sample)",
  doctor: "Doctor (sample)",
  store: "Store (sample)",
  patient: "Patient (sample)",
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<DemoRole>("admin");

  // Menu-only role filter (NOT authentication or security)
  useEffect(() => { setRole(getDemoRole() || "admin"); }, []);

  const allowed = ROLE_MENU[role];
  const hasMore = ["doctors", "patients", "inquiries", "content", "staff"].some((m) => allowed.includes(m));
  const visibleNav = NAV.filter((item) => allowed.includes(item.menu));
  const visibleMobileNav = MOBILE_NAV.filter((item) => item.menu !== "more" || hasMore);
  const roleLabel = ROLE_LABEL[role];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <AdminRoleContext.Provider value={role}>
    <div className="min-h-screen bg-background text-on-background">
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 bg-surface border-b border-border">
        <div className="px-4 min-h-[56px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] hover:bg-surface-subtle" onClick={() => setOpen(v=>!v)} aria-label="Open menu" aria-expanded={open}>
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
            <Link href="/admin" aria-label="Biyyam Admin home"><BrandLogo size="sm" onDark /></Link>
          </div>
          <span className="text-[12px] font-medium px-2 py-1 rounded-full bg-[#fff3e8] text-accent border border-[#f2dccb]">Demo</span>
        </div>
        {open && (
          <div className="border-t border-border bg-surface px-4 py-3">
            <nav className="flex flex-col gap-1" aria-label="Admin navigation">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`min-h-[48px] px-3 rounded-[8px] flex items-center gap-3 text-[15px] ${active ? "bg-primary-container/40 text-primary font-semibold" : "text-on-background hover:bg-surface-subtle"}`}>
                    <Icon size={18} aria-hidden="true" /> {t(item.key)}
                  </Link>
                );
              })}
              <Link href="/login" onClick={() => setOpen(false)} className="min-h-[48px] px-3 rounded-[8px] flex items-center gap-3 text-[15px] text-muted hover:bg-surface-subtle mt-2 border-t border-border pt-2">
                <LogOut size={18} aria-hidden="true" /> {t("admin.logout")} / Switch role
              </Link>
            </nav>
          </div>
        )}
      </div>

      <div className="lg:flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:w-[240px] lg:flex-col lg:fixed lg:inset-y-0 bg-[#103d2f] text-white">
          <div className="px-5 py-5 border-b border-[#2a5e4d]">
            <Link href="/" className="flex flex-col items-start gap-1" aria-label="Biyyam Ayurveda home">
              <BrandLogo size="sm" onDark />
              <div className="text-[11px] text-[#b9d6ca]">{t("admin.portal")}</div>
            </Link>
          </div>
          <div className="px-4 py-3 border-b border-[#2a5e4d]">
            <p className="text-[11px] uppercase tracking-wide text-[#9fc2b3] mb-1">Branch</p>
            <p className="text-[14px] font-medium">Edappal</p>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Admin navigation">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link key={item.href} href={item.href} className={`min-h-[44px] px-3 rounded-[8px] flex items-center gap-3 text-[14px] transition-colors ${active ? "bg-[#1e6b52] text-white font-semibold" : "text-[#d7e8e1] hover:bg-[#1a4f3e] hover:text-white"}`}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{t(item.key)}</span>
                </Link>
              );
            })}
          </nav>
          <div className="px-3 py-4 border-t border-[#2a5e4d] space-y-1">
            <div className="px-3 py-2 text-[12px] text-[#b9d6ca]">Demo role: <span className="text-white font-medium">{roleLabel}</span></div>
            <Link href="/login" className="min-h-[44px] px-3 rounded-[8px] flex items-center gap-3 text-[14px] text-[#d7e8e1] hover:bg-[#1a4f3e] hover:text-white">
              <LogOut size={18} aria-hidden="true" /> {t("admin.logout")} / Switch role
            </Link>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 lg:ml-[240px] min-w-0">
          <div className="hidden lg:flex sticky top-0 z-30 bg-surface border-b border-border min-h-[56px] items-center justify-between px-6">
            <div>
              <p className="text-[13px] text-muted">Biyyam Ayurveda Marma Chikitsalayam &amp; Unani Hospital</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[12px] font-medium px-2.5 py-1 rounded-full bg-[#fff3e8] text-accent border border-[#f2dccb]">DEMO MODE — sample data</span>
              <span className="text-[13px] text-muted">Role: <span className="font-medium text-on-background">{roleLabel}</span></span>
            </div>
          </div>
          <main className="p-4 sm:p-6 pb-[96px] lg:pb-6 min-w-0">{children}</main>
        </div>
      </div>

      {/* Mobile admin bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border pb-[env(safe-area-inset-bottom)]" aria-label="Admin mobile navigation">
        <div className="flex">
          {visibleMobileNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link key={item.href} href={item.href} className={`flex-1 min-h-[64px] flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium ${active ? "text-primary" : "text-muted"}`}>
                <Icon size={20} aria-hidden="true" />
                <span className="truncate max-w-full">{t(item.key)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
    </AdminRoleContext.Provider>
  );
}
