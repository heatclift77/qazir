# i18n — `src/lib/i18n`

Single source of truth for translations and the locale registry. Used by `useTranslation()`
(see `src/features/settings`).

## Files
- `locales.ts` — `SUPPORTED_LOCALES`, `DEFAULT_LOCALE`, `Locale` type, `MESSAGES` (`en`/`id`), `translate()`, `isLocale()`, `localeLabel()`.
- `index.ts` — re-exports the public API.

## How to add a language (modular by design)
1. Add `{ code: "xx", label: "Xx" }` to `SUPPORTED_LOCALES`.
2. Add a `const xx: Messages = { ... }` object and include it in `MESSAGES`.

`Messages = Widen<typeof en>`, so **TypeScript forces every key to be present** in any new
locale — missing translations fail the typecheck.

## Usage
- `translate(locale, key, vars?)` resolves dotted keys (`"kasir.checkout"`), supports `{var}`
  interpolation, and falls back: `locale → DEFAULT_LOCALE → the key itself`.
- Keys are grouped by screen: `nav.*`, `common.*`, `kasir.*`, `products.*`, `sales.*`, `cash.*`,
  `users.*`, `settings.*`, `dashboard.*`, `session.*`, `errors.*`, `login.*`, `app.*`.
- Never hardcode user-facing strings in components — add a key here and use `t("key")`.
