import { z } from "zod";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/locales";
import { SUPPORTED_CURRENCIES, type Currency } from "@/lib/currency";

export const languageSchema = z
  .string()
  .refine((v): v is Locale => SUPPORTED_LOCALES.some((l) => l.code === v), {
    message: "Bahasa tidak didukung",
  });

export type LanguageInput = z.infer<typeof languageSchema>;

export const currencySchema = z
  .string()
  .refine((v): v is Currency => SUPPORTED_CURRENCIES.some((c) => c.code === v), {
    message: "Mata uang tidak didukung",
  });

export type CurrencyInput = z.infer<typeof currencySchema>;
