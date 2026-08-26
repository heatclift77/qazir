# cash feature — `src/features/cash`

Client hooks for the cash drawer UI (registers, sessions, movements, reports).

## Files
- `hooks.ts` — `useRegisters`, `useCurrentSession`, `useSessions`, `useOpenSession`, `useAddMovement`, `useCloseSession`, plus types `CashSession`, `SessionReport`.

## API
- `useRegisters()` → register list (admin creates via `useCreateRegister` if added later).
- `useCurrentSession()` → the cashier's active session or `null` (used by Kasir page to gate checkout).
- `useSessions()` → paginated session history.
- `useOpenSession()` → mutation `{ registerId, openingFloat }`.
- `useAddMovement()` → mutation `{ sessionId, type: "in"|"out", amount, note }`.
- `useCloseSession()` → mutation `{ id, input: { countedCash, note } }` → returns `SessionReport` (Z-report).

`SessionReport` mirrors the server DTO: `netSales`, `cashSales`, `movementIn/Out`, `expectedCash`, `countedCash`, `variance`, etc.

## Notes
- The Kasir page uses `useCurrentSession()` to show a banner + disable checkout when no session is open.
- X-report is read-only (`getSessionReport(id, "x")`); Z-report only after close.
- All hooks invalidate `["cash"]` so the active-session card, history, and expected-cash stay in sync.
