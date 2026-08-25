import type { Db } from "@/server/db/connection";

const TAX_RATE_KEY = "tax_rate";

export interface SettingService {
  get(key: string): string | null;
  set(key: string, value: string): void;
  getTaxRate(): number;
  setTaxRate(rate: number): void;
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

    getTaxRate(): number {
      const raw = this.get(TAX_RATE_KEY);
      const rate = Number(raw);
      return Number.isFinite(rate) && rate >= 0 ? rate : 0;
    },

    setTaxRate(rate: number): void {
      this.set(TAX_RATE_KEY, String(rate));
    },
  };
}
