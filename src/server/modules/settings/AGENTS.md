# settings module — `src/server/modules/settings`

Application settings persisted as a key/value table. Currently **language** and **currency**.

## Files
- `setting.service.ts` — `createSettingService(db)` → `SettingService`.
- `setting.schema.ts` — Zod: `languageSchema` (validates against `SUPPORTED_LOCALES` from `src/lib/i18n`), `currencySchema` (validates against `SUPPORTED_CURRENCIES` from `src/lib/currency`).

## Public API (`SettingService`)
- `get(key)`, `set(key, value)` — generic KV.
- `getLanguage()` → `Locale` (defaults to `DEFAULT_LOCALE` if unset/invalid).
- `setLanguage(locale)` — persists the chosen UI language.
- `getCurrency()` → `Currency` (`"idr" | "usd"`, defaults to `DEFAULT_CURRENCY` if unset/invalid).
- `setCurrency(currency)` — persists the chosen display currency.

## Notes
- Backed by the `settings` table (`key TEXT PRIMARY KEY, value TEXT`). Seed for `tax_rate` was removed (tax feature dropped).
- The language value drives `useTranslation()` via `/api/settings/language`; currency drives `useCurrencyFormat()` via `/api/settings/currency`.
- Currency is display-only: the chosen code controls symbol/grouping (IDR = Rp, 0 decimals; USD = $, 2 decimals). No FX conversion is performed.
- To add a new setting: extend `SettingService` here, add a schema in `setting.schema.ts`, and a route under `src/app/api/settings/`.
