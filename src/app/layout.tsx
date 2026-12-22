import type { Metadata, Viewport } from "next";
import { Nunito, Noto_Sans, Noto_Sans_Malayalam, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans",
  display: "swap",
});

const notoMalayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-malayalam",
  display: "swap",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-tamil",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Biyyam Ayurveda Marma Chikitsalayam & Unani Hospital",
    template: "%s | Biyyam Ayurveda",
  },
  description:
    "Biyyam Ayurveda Marma Chikitsalayam & Unani Hospital near Edappal, Kerala. Book appointments and explore traditional Ayurveda and Unani care.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${nunito.variable} ${notoSans.variable} ${notoMalayalam.variable} ${notoTamil.variable}`}>
      <body className="min-h-screen bg-background text-on-background antialiased">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
