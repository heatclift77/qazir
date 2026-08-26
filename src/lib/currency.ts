// Currency registry + formatting. Stored amounts are integers; the chosen
// currency only controls display notation (symbol + grouping). No FX conversion
// is performed yet — see settings module AGENTS.md.

export const SUPPORTED_CURRENCIES = [
  { code: "idr", label: "Rupiah (Rp)", intl: "IDR", locale: "id-ID" },
  { code: "usd", label: "Dolar AS ($)", intl: "USD", locale: "en-US" },
] as const;

export type Currency = (typeof SUPPORTED_CURRENCIES)[number]["code"];

export const DEFAULT_CURRENCY: Currency = "idr";

export function isCurrency(value: unknown): value is Currency {
  return (
    typeof value === "string" &&
    SUPPORTED_CURRENCIES.some((c) => c.code === value)
  );
}

export function currencyIntl(currency: Currency): string {
  return SUPPORTED_CURRENCIES.find((c) => c.code === currency)?.intl ?? "IDR";
}

export function currencyLocale(currency: Currency): string {
  return SUPPORTED_CURRENCIES.find((c) => c.code === currency)?.locale ?? "id-ID";
}

export function currencyLabel(currency: Currency): string {
  return SUPPORTED_CURRENCIES.find((c) => c.code === currency)?.label ?? "Rupiah (Rp)";
}

export function formatMoney(amount: number, currency: Currency): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(currencyLocale(currency), {
      style: "currency",
      currency: currencyIntl(currency),
      minimumFractionDigits: currency === "usd" ? 2 : 0,
      maximumFractionDigits: currency === "usd" ? 2 : 0,
    }).format(safe);
  } catch {
    return String(safe);
  }
}
