# currency — `src/lib/currency`

Currency registry + formatting. Stored amounts are integers; the chosen currency only
controls display notation (symbol + grouping). No FX conversion is performed.

## Files
- `currency.ts` — `SUPPORTED_CURRENCIES`, `Currency` type, `DEFAULT_CURRENCY`, `isCurrency()`, `formatMoney()`, plus `currencyIntl`/`currencyLocale`/`currencyLabel`.

## API
- `SUPPORTED_CURRENCIES` — currently `[{ code: "idr", intl: "IDR", locale: "id-ID" }, { code: "usd", intl: "USD", locale: "en-US" }]`.
- `Currency` = `"idr" | "usd"`.
- `formatMoney(amount, currency)` → `Intl.NumberFormat` string. IDR = `Rp 18.000` (0 decimals); USD = `$18,000.00` (2 decimals).
- `isCurrency(v)` — type guard used by the settings schema/service to validate stored values.

## Notes
- This is the single source of truth for *which currencies exist*. The `settings` module persists
  the user's choice (`idr`/`usd`); the `CurrencyProvider` (`src/features/settings/currency-provider.tsx`)
  exposes `useCurrencyFormat().format(amount)` for components.
- To add a currency: append to `SUPPORTED_CURRENCIES` (code + Intl `intl` code + `locale`). No i18n
  keys are required.
- Do NOT hardcode `Rp`/`$` in components — always use `format()` so the displayed currency follows
  the user's preference.
