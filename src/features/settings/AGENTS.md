# settings feature — `src/features/settings`

Language/i18n client: provider, hook, and the language selector. Pairs with `src/server/modules/settings`.

## Files
- `hooks.ts` — `useLanguage()`, `useSetLanguage()`, `readStoredLocale()`, `writeStoredLocale()`, `STORAGE_KEY`; plus `useCurrency()`, `useSetCurrency()`, `readStoredCurrency()`, `writeStoredCurrency()`, `STORAGE_KEY_CURRENCY`.
- `language-provider.tsx` — `LanguageProvider`, `useTranslation()`.
- `language-select.tsx` — `LanguageSelect` (a `<select>` bound to `SUPPORTED_LOCALES`).
- `currency-provider.tsx` — `CurrencyProvider`, `useCurrencyFormat()`.
- `currency-select.tsx` — `CurrencySelect` (a `<select>` bound to `SUPPORTED_CURRENCIES` from `src/lib/currency`).

## API
- `useTranslation()` → `{ locale, setLocale, t }`. `t(key, vars?)` translates using `src/lib/i18n/locales.ts`.
- `setLocale(locale)` updates state, persists to `localStorage`, and `PUT /api/settings/language` (best-effort). It also optimistically updates the React Query cache so the server-sync effect does not clobber the choice.
- `useCurrencyFormat()` → `{ currency, setCurrency, format }`. `format(amount)` formats via `formatMoney(amount, currency)` from `src/lib/currency`. `setCurrency` mirrors the language pattern (localStorage + optimistic cache + `PUT /api/settings/currency`).
- `useLanguage()` / `useSetLanguage()` / `useCurrency()` / `useSetCurrency()` are the raw GET/PUT hooks (providers use them internally).

## Notes — IMPORTANT (lint/behavior)
- `LanguageProvider` and `CurrencyProvider` sync the server's saved value to state **once** on first load. They do NOT continuously override local state, so user changes stick.
- Per Next 16 react-hooks rules (`set-state-in-effect`, ref-during-render are errors): keep server-sync logic as the "adjust state during render" pattern already implemented; do not reintroduce `setState` inside `useEffect` or ref writes during render here.
- Add a language: add to `SUPPORTED_LOCALES` + add a `Messages` object in `src/lib/i18n/locales.ts` (TS enforces all keys present).
- Add a currency: add to `SUPPORTED_CURRENCIES` in `src/lib/currency.ts` (label + Intl `intl` code + `locale`). No translation keys needed.
