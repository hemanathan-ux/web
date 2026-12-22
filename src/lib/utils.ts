import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SITE = {
  name: "Biyyam Ayurveda Marma Chikitsalayam & Unani Hospital",
  shortName: "Biyyam Ayurveda",
  phone: "0494 266 9806",
  phoneTel: "+914942669806",
  whatsapp: "9194942669806",
  email: "biyyamayurvedahospital@gmail.com",
  address: "Near Biyyam Regulator Cum Bridge, Edappal, Malappuram 679576, Kerala",
};

export const BRANCHES = [
  { id: "edappal", name: "Edappal", address: "Near Biyyam Regulator Cum Bridge, Edappal, Malappuram 679576", hours: "8:00 AM – 7:00 PM (Daily)", mapQuery: "Biyyam Regulator Cum Bridge Edappal Malappuram" },
  { id: "alathiyur", name: "Alathiyur", address: "Alathiyur branch — address to be confirmed", hours: "Timings to be confirmed", mapQuery: "Alathiyur Malappuram Kerala" },
] as const;

export type Lang = "en" | "ml" | "ta";
export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "en", label: "English", short: "EN" },
  { id: "ml", label: "മലയാളം", short: "മ" },
  { id: "ta", label: "தமிழ்", short: "த" },
];
