import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { CartProvider } from "@/components/public/cart-provider";

function HeaderFallback() {
  return <div className="h-[113px] bg-surface border-b border-border" aria-hidden="true" />;
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
    <div className="min-h-screen flex flex-col bg-background">
      <div className="bg-[#1a6a50] text-white text-[13px]">
        <div className="container-page py-2 flex items-center justify-between gap-3">
          <p className="leading-[1.5]">Demo mode — sample data only. No real patient data.</p>
          <p className="hidden sm:block text-[#d4ebe2]">Edappal, Kerala • 8:00 AM – 7:00 PM</p>
        </div>
      </div>
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main id="main-content" className="flex-1 pb-[88px] lg:pb-0">
        {children}
      </main>
      <SiteFooter />
      <MobileActionBar />
    </div>
    </CartProvider>
  );
}
