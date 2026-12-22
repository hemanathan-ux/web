"use client";

import Link from "next/link";
import { Phone, MessageCircle, CalendarDays } from "lucide-react";
import { SITE } from "@/lib/utils";
import { useLang } from "@/components/language-provider";

export function MobileActionBar() {
  const { t } = useLang();
  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello, I would like to enquire about Biyyam Ayurveda Hospital.")}`;
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border shadow-[0_-2px_10px_rgba(28,38,32,0.06)] pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-3 gap-2 p-2 max-w-[560px] mx-auto">
        <a href={`tel:${SITE.phoneTel}`} className="min-h-[52px] rounded-[10px] border border-primary text-primary font-semibold text-[14px] inline-flex items-center justify-center gap-2 hover:bg-primary-container/20">
          <Phone size={18} aria-hidden="true" />
          <span>{t("nav.call")}</span>
        </a>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="min-h-[52px] rounded-[10px] border border-[#25a05a] text-[#1a7a43] font-semibold text-[14px] inline-flex items-center justify-center gap-2 hover:bg-leaf-tint">
          <MessageCircle size={18} aria-hidden="true" />
          <span>{t("nav.whatsapp")}</span>
        </a>
        <Link href="/book" className="min-h-[52px] rounded-[10px] bg-primary text-on-primary font-semibold text-[14px] inline-flex items-center justify-center gap-2 hover:bg-[#124f3a]">
          <CalendarDays size={18} aria-hidden="true" />
          <span>{t("nav.book")}</span>
        </Link>
      </div>
    </div>
  );
}
