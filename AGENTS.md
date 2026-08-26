# Qazir POS — AI Context Guide (AGENTS.md)

Retail Point-of-Sale web app for small/medium retail (Indonesia). Built with Next.js 16
(App Router), TypeScript, better-sqlite3, TanStack Query/Table, and Zod.

## Stack & Commands
- **Runtime:** Node 24, Next.js 16, React 19, TypeScript (strict).
- **Build (REQUIRED flag):** `next build --webpack`. Turbopack fails on this machine
  (native `@next/swc` binding invalid), so always use `--webpack`.
- **Dev:** `npm run dev` → runs `next dev --webpack`.
- **Lint:** `npm run lint` (ESLint, Next config). Note: Next 16 enables strict
  react-hooks rules — `set-state-in-effect` and writing refs during render are **errors**.
  Use the "adjust state during render" pattern or `useState` lazy init instead.
- **Typecheck:** `npm run typecheck` (`tsc --noEmit`).
- **Tests:** `npm test` (Vitest). Tests live in `tests/` and use `tests/helpers/context.ts`
  (`createTestContext()`) which wires in-memory services.

## Architecture (modular)
- **Backend modules:** `src/server/modules/<name>/` — each has `repository.ts` (DB access),
  `service.ts` (business logic, returns DTOs), and `schema.ts` (Zod). Exported as
  `create<Name>Service(deps)` / `create<Name>Repository(db)`.
- **Dependency injection:** `src/server/container.ts` (`getContainer()`) builds and wires
  all services. Add new service deps here.
- **Database:** better-sqlite3. Schema & seed in `src/server/db/migrate.ts`
  (uses `CREATE TABLE IF NOT EXISTS` + `ensureColumn` for forward-compat with old DBs).
- **Auth:** JWT (jose, HS256) in httpOnly cookie `pos_session`. Roles: `admin` | `kasir`.
  Guard logic in `src/proxy.ts` (Next 16 renamed middleware to `proxy.ts`, exporting `proxy`).
  API routes use `requireSession()` / `requireSession(["admin"])` from `src/server/lib/http`.
- **API routes:** `src/app/api/**/route.ts`, each `export async function GET/POST`
  wrapped in `route()` and calling `getContainer()`.
- **Frontend features:** `src/features/<name>/hooks.ts` — TanStack Query hooks
  (`useX`, `useXMutation`) talking to the API. Tables use `@tanstack/react-table` v8.
- **UI kit:** `src/components/ui/*` (Button, Input, Label, Select, Card, Modal, Badge, Spinner).
- **i18n:** `src/lib/i18n/locales.ts` is the single source of truth (registry + messages
  `en`/`id`). `LanguageProvider` + `useTranslation()` expose `t(key)`. Add a language by
  adding one entry to `SUPPORTED_LOCALES` and one object to `MESSAGES`.

## Domain model
- **Users:** admin/kasir accounts (`users` table). Auth + user management in `users` module.
- **Products:** catalog (`products` table, soft-archive via `is_active`).
- **Sales:** a Sale has items + a separate Payment row. **Every sale must be linked to an
  open CashSession** (else `409`). Tax removed — `total = subtotal − discount`.
- **Cash:** CashRegister → CashSession (open/close) → CashMovement (in/out). The session
  ties sales together for reconciliation. `X-Report` (read-only) and `Z-Report`
  (after close, with variance) are built by `cash.service.buildReport`.
- **Settings:** `language` and `currency`, both persisted in the `settings` key/value
  table (`src/server/modules/settings`). Currency is currently limited to `idr` | `usd`.

## Conventions / gotchas
- Currency is configurable (`idr` | `usd`) via the settings module. Format any
  monetary amount with `format(amount)` from `useCurrencyFormat()` (`src/features/settings/currency-provider`),
  or `formatMoney(amount, currency)` from `src/lib/currency`. Display-only: no FX conversion is
  performed, so stored integer amounts are shown in the selected currency's notation (IDR = 0
  decimals, USD = 2 decimals). Do NOT hardcode `Rp`/`$` or call the old `formatRupiah()`.
- Services throw `HttpError(status, message)` from `src/server/lib/http`; never return
  raw errors to the client.
- Shared Zod schemas live in module `schema.ts` and are reused by API routes + services.
- Client hooks return `data/isLoading/error`; mutations use `mutate`/`mutateAsync`.
- Printable receipts/reports use the `.receipt-print` CSS class + `window.print()`
  (print styles in `src/app/globals.css`).
- When changing DB schema, also handle existing databases via `ensureColumn` in migrate.ts.

## Where to add things
- New entity/feature → new folder under `src/server/modules/<name>` + matching
  `src/features/<name>` + API route under `src/app/api/<name>`.
- New page → `src/app/(app)/<name>/page.tsx` (inside the authed `(app)` layout).
- New locale string → add key to both `en` and `id` in `src/lib/i18n/locales.ts`.
