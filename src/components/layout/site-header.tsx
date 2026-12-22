"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Phone, ShoppingCart, ChevronDown, User, MapPin } from "lucide-react";
import { BRANCHES, LANGS, SITE, type Lang } from "@/lib/utils";
import { useLang } from "@/components/language-provider";
import { useCart } from "@/components/public/cart-provider";
import { BrandLogo } from "@/components/layout/brand-logo";

const NAV = [
  { href: "/treatments", key: "nav.treatments" },
  { href: "/doctors", key: "nav.doctors" },
  { href: "/store", key: "nav.store" },
  { href: "/gallery", key: "nav.gallery" },
  { href: "/contact", key: "nav.contact" },
];

export function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [branch, setBranch] = useState<(typeof BRANCHES)[number]["id"]>("edappal");
  const { count: cartCount } = useCart();

  const branchName = BRANCHES.find((b) => b.id === branch)?.name ?? "Edappal";

  return (
    <header className="sticky top-0 z-40 w-full bg-surface border-b border-border shadow-sm">
      {/* Row 1 */}
      <div className="border-b border-border/70">
        <div className="container-page flex items-center justify-between gap-3 min-h-[56px] py-2">
          <Link href="/" className="flex items-center min-w-0" aria-label={SITE.shortName + " home"}>
            <BrandLogo size="md" priority />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Branch selector */}
            <label className="hidden md:flex items-center gap-1.5 text-[14px] text-muted">
              <MapPin size={16} className="text-primary" aria-hidden="true" />
              <span className="sr-only">{t("nav.branch")}</span>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value as typeof branch)}
                className="bg-transparent text-on-background font-medium text-[14px] min-h-[40px] pr-1 py-1 rounded-[8px] border-0 focus-visible:outline focus-visible:outline-3 focus-visible:outline-focus cursor-pointer"
                aria-label={t("nav.branch")}
              >
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </label>

            {/* Language switch */}
            <div className="flex items-center rounded-[8px] border border-border bg-surface-subtle p-0.5" role="group" aria-label={t("nav.language")}>
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLang(l.id)}
                  className={`min-h-[36px] min-w-[40px] px-2 rounded-[6px] text-[13px] font-semibold transition-colors ${
                    lang === l.id ? "bg-primary text-on-primary" : "text-muted hover:text-on-background"
                  }`}
                  aria-pressed={lang === l.id}
                  aria-label={l.label}
                >
                  {l.short}
                </button>
              ))}
            </div>

            <Link href="/cart" className="relative inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-[8px] hover:bg-surface-subtle text-on-background" aria-label={`${t("nav.cart")}${cartCount ? `, ${cartCount} items` : ""}`}>
              <ShoppingCart size={22} aria-hidden="true" />
              {cartCount > 0 && <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-on-accent text-[11px] font-bold flex items-center justify-center">{cartCount}</span>}
            </Link>

            <Link href="/login" className="hidden sm:inline-flex items-center gap-2 min-h-[48px] px-4 rounded-[8px] border border-primary text-primary font-semibold text-[15px] hover:bg-primary-container/30">
              <User size={18} aria-hidden="true" />
              <span>{t("nav.login")}</span>
            </Link>

            <button
              className="lg:hidden inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-[8px] hover:bg-surface-subtle"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("nav.close") : t("nav.menu")}
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2 - desktop nav */}
      <div className="hidden lg:block">
        <div className="container-page flex items-center justify-between gap-4 min-h-[56px]">
          <nav className="flex items-center gap-1" aria-label="Primary">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-[48px] px-3 inline-flex items-center text-[15px] font-medium rounded-[6px] transition-colors ${
                    active ? "text-primary bg-primary-container/30" : "text-on-background hover:text-primary hover:bg-surface-subtle"
                  }`}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <a href={`tel:${SITE.phoneTel}`} className="inline-flex items-center gap-2 min-h-[48px] px-2 text-[15px] font-medium text-on-background hover:text-primary">
              <Phone size={18} className="text-primary" aria-hidden="true" />
              <span>{SITE.phone}</span>
            </a>
            <Link href="/book" className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold text-[15px] hover:bg-[#124f3a]">
              {t("nav.book")}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {open && (
        <div id="mobile-menu" className="lg:hidden border-t border-border bg-surface">
          <div className="container-page py-4 flex flex-col gap-1">
            <div className="flex items-center gap-2 px-3 py-2 mb-2 text-[14px] text-muted">
              <MapPin size={16} className="text-primary" aria-hidden="true" />
              <label className="sr-only" htmlFor="m-branch">{t("nav.branch")}</label>
              <select id="m-branch" value={branch} onChange={(e) => setBranch(e.target.value as typeof branch)} className="bg-surface-subtle border border-border rounded-[8px] min-h-[44px] px-3 text-on-background w-full max-w-[220px]">
                {BRANCHES.map((b) => (<option key={b.id} value={b.id}>{b.name}</option>))}
              </select>
            </div>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="min-h-[48px] px-3 inline-flex items-center text-[16px] font-medium rounded-[8px] hover:bg-surface-subtle text-on-background">
                {t(item.key)}
              </Link>
            ))}
            <Link href="/profile" onClick={() => setOpen(false)} className="min-h-[48px] px-3 inline-flex items-center text-[16px] font-medium rounded-[8px] hover:bg-surface-subtle text-on-background">{t("nav.myBookings")}</Link>
            <Link href="/contact" onClick={() => setOpen(false)} className="min-h-[48px] px-3 inline-flex items-center text-[16px] font-medium rounded-[8px] hover:bg-surface-subtle text-on-background">{t("nav.timings")}</Link>
            <div className="border-t border-border mt-2 pt-3 flex flex-col gap-2">
              <Link href="/login" onClick={() => setOpen(false)} className="min-h-[48px] px-3 inline-flex items-center gap-2 text-[16px] font-semibold text-primary">
                <User size={18} aria-hidden="true" /> {t("nav.login")}
              </Link>
              <a href={`tel:${SITE.phoneTel}`} className="min-h-[48px] px-3 inline-flex items-center gap-2 text-[16px] text-on-background">
                <Phone size={18} className="text-primary" aria-hidden="true" /> {SITE.phone}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
