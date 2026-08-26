"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api-client";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";
import { DEFAULT_CURRENCY, type Currency } from "@/lib/currency";

export function useLanguage() {
  return useQuery({
    queryKey: ["settings", "language"],
    queryFn: () => apiGet<{ language: Locale }>("/api/settings/language"),
    staleTime: 5 * 60_000,
  });
}

export function useSetLanguage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (language: Locale) =>
      apiPost<{ language: Locale }>("/api/settings/language", { language }),
    onSuccess: (data) => {
      qc.setQueryData(["settings", "language"], data);
    },
  });
}

export const STORAGE_KEY = "qazir.locale";

export function readStoredLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "en" || stored === "id" ? stored : DEFAULT_LOCALE;
}

export function writeStoredLocale(locale: Locale): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, locale);
}

export function useCurrency() {
  return useQuery({
    queryKey: ["settings", "currency"],
    queryFn: () => apiGet<{ currency: Currency }>("/api/settings/currency"),
    staleTime: 5 * 60_000,
  });
}

export function useSetCurrency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (currency: Currency) =>
      apiPost<{ currency: Currency }>("/api/settings/currency", { currency }),
    onSuccess: (data) => {
      qc.setQueryData(["settings", "currency"], data);
    },
  });
}

export const STORAGE_KEY_CURRENCY = "qazir.currency";

export function readStoredCurrency(): Currency {
  if (typeof window === "undefined") return DEFAULT_CURRENCY;
  const stored = window.localStorage.getItem(STORAGE_KEY_CURRENCY);
  return stored === "idr" || stored === "usd" ? stored : DEFAULT_CURRENCY;
}

export function writeStoredCurrency(currency: Currency): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY_CURRENCY, currency);
}
