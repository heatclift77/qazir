"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  DEFAULT_LOCALE,
  translate,
  type Locale,
  type Messages,
} from "@/lib/i18n";
import { readStoredLocale, useLanguage, useSetLanguage, writeStoredLocale } from "./hooks";

type Vars = Record<string, string | number>;

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: Vars) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale());
  const serverLanguage = useLanguage();
  const setLanguageMutation = useSetLanguage();
  const queryClient = useQueryClient();

  // Sinkronkan preferensi server (jika ada) ke state saat pertama kali data tiba.
  // Pola "adjust state during render" — aman dan tidak memicu peringatan react-hooks.
  if (serverLanguage.data?.language && serverLanguage.data.language !== locale) {
    setLocaleState(serverLanguage.data.language);
  }

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      writeStoredLocale(next);
      if (typeof document !== "undefined") document.documentElement.lang = next;
      // Update cache secara optimistis agar sinkronisasi render di atas tidak
      // menimpa pilihan pengguna selagi respons server masih dalam perjalanan.
      queryClient.setQueryData(["settings", "language"], { language: next });
      setLanguageMutation.mutate(next);
    },
    [setLanguageMutation, queryClient]
  );

  const t = useCallback(
    (key: string, vars?: Vars) => translate(locale, key, vars),
    [locale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Fallback aman jika digunakan di luar provider (mis. saat SSR awal).
    return {
      locale: DEFAULT_LOCALE,
      setLocale: () => {},
      t: (key: string, vars?: Vars) => translate(DEFAULT_LOCALE, key, vars),
    } satisfies LanguageContextValue;
  }
  return ctx;
}

export type { Locale, Messages };
