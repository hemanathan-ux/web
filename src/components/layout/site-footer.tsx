"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { SITE } from "@/lib/utils";
import { useLang } from "@/components/language-provider";
import { BrandLogo } from "@/components/layout/brand-logo";

const YEAR = 2026;

export function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="bg-[#10261e] text-[#eef5f1] mt-auto">
      <div className="container-page py-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-4">
            <BrandLogo size="lg" onDark />
          </div>
          <p className="text-[14px] leading-[1.7] text-[#d3e2da] max-w-[32ch]">{t("footer.about")}</p>
        </div>

        <div>
          <h3 className="font-headline text-[16px] text-white mb-4">{t("footer.quickLinks")}</h3>
          <ul className="space-y-2 text-[14px]">
            {[
              ["/treatments", "nav.treatments"],
              ["/doctors", "nav.doctors"],
              ["/store", "nav.store"],
              ["/gallery", "nav.gallery"],
              ["/contact", "nav.contact"],
              ["/book", "nav.book"],
            ].map(([href, key]) => (
              <li key={href}><Link href={href} className="inline-flex min-h-[36px] items-center text-[#d3e2da] hover:text-white underline-offset-4 hover:underline">{t(key)}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-headline text-[16px] text-white mb-4">{t("footer.policies")}</h3>
          <ul className="space-y-2 text-[14px]">
            {[
              ["/privacy", "footer.privacy"],
              ["/terms", "footer.terms"],
              ["/shipping", "footer.shipping"],
              ["/refunds", "footer.refunds"],
            ].map(([href, key]) => (
              <li key={href}><Link href={href} className="inline-flex min-h-[36px] items-center text-[#d3e2da] hover:text-white underline-offset-4 hover:underline">{t(key)}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-headline text-[16px] text-white mb-4">{t("footer.contact")}</h3>
          <ul className="space-y-3 text-[14px] text-[#d3e2da]">
            <li className="flex gap-3"><MapPin size={18} className="text-[#8fd9b8] shrink-0 mt-0.5" aria-hidden="true" /><span>{SITE.address}</span></li>
            <li className="flex gap-3"><Phone size={18} className="text-[#8fd9b8] shrink-0 mt-0.5" aria-hidden="true" /><a className="hover:text-white min-h-[24px] inline-flex items-center" href={`tel:${SITE.phoneTel}`}>{SITE.phone}</a></li>
            <li className="flex gap-3"><Mail size={18} className="text-[#8fd9b8] shrink-0 mt-0.5" aria-hidden="true" /><a className="hover:text-white break-all min-h-[24px] inline-flex items-center" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li className="flex gap-3"><Clock size={18} className="text-[#8fd9b8] shrink-0 mt-0.5" aria-hidden="true" /><span><span className="text-white font-medium">{t("footer.hours")}:</span> {t("footer.hoursValue")}</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#2a4a3e]">
        <div className="container-page py-4 flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center text-[13px] text-[#b7cdc3]">
          <p>© {YEAR} {t("footer.rights")}</p>
          <p className="text-[#93ada1]">Demo mode — no real patient data.</p>
        </div>
      </div>
    </footer>
  );
}
