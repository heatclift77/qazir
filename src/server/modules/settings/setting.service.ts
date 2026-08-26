import type { Db } from "@/server/db/connection";
import { isLocale, DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { isCurrency, DEFAULT_CURRENCY, type Currency } from "@/lib/currency";

const LANGUAGE_KEY = "language";
const CURRENCY_KEY = "currency";

export interface SettingService {
  get(key: string): string | null;
  set(key: string, value: string): void;
  getLanguage(): Locale;
  setLanguage(locale: Locale): void;
  getCurrency(): Currency;
  setCurrency(currency: Currency): void;
}

export function createSettingService(db: Db): SettingService {
  return {
    get(key: string): string | null {
      const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key) as
        | { value: string | null }
        | undefined;
      return row?.value ?? null;
    },

    set(key: string, value: string): void {
      db.prepare(
        "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
      ).run(key, value);
    },

    getLanguage(): Locale {
      const raw = this.get(LANGUAGE_KEY);
      return isLocale(raw) ? raw : DEFAULT_LOCALE;
    },

    setLanguage(locale: Locale): void {
      this.set(LANGUAGE_KEY, locale);
    },

    getCurrency(): Currency {
      const raw = this.get(CURRENCY_KEY);
      return isCurrency(raw) ? raw : DEFAULT_CURRENCY;
    },

    setCurrency(currency: Currency): void {
      this.set(CURRENCY_KEY, currency);
    },
  };
}
