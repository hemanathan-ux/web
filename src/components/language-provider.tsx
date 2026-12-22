"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/lib/utils";
import { t as translate } from "@/content/i18n";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("biyyam-lang") as Lang | null;
    if (saved === "en" || saved === "ml" || saved === "ta") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("biyyam-lang", l);
    document.documentElement.lang = l === "ml" ? "ml" : l === "ta" ? "ta" : "en";
  };

  const t = (key: string) => translate(lang, key);

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
