# cash module — `src/server/modules/cash`

Cash drawer lifecycle: registers, sessions (open/close), movements, and reconciliation reports.

## Files
- `cash.repository.ts` — `createCashRepository(db)` → `CashRepository` (registers, sessions, movements, payments, sessions-by-user).
- `cash.service.ts` — `createCashService({ db, cash, sales })` → `CashService`.
- `cash.schema.ts` — Zod: `createRegisterSchema`, `openSessionSchema`, `addMovementSchema`, `closeSessionSchema`.

## Public API (`CashService`)
- `listRegisters()`, `createRegister(name)` (admin).
- `currentSession(userId)` → active `CashSessionDto` or `null`.
- `openSession(actor, { registerId, openingFloat })` → `CashSessionDto` (409 if user already has an open session).
- `addMovement(actor, { sessionId, type, amount, note })`.
- `closeSession(actor, sessionId, { countedCash, note })` → `SessionReport` (Z-report). 409 if already closed.
- `getSessionReport(sessionId, "x" | "z")` → `SessionReport`. `getSessionReport(..., "z")` throws `400` if session still open.
- `listSessions(filter)`, `listMovements(sessionId)`, `getOpenSessionOrThrow(userId)`.

## Report math (`buildReport`)
- `cashNet = Σ(payment.amount − payment.change_due)` for `method = "cash"`.
- `expectedCash = openingFloat + cashNet + movementIn − movementOut`.
- `variance = countedCash − expectedCash` (only meaningful after close).

## Notes
- `SessionReport` includes `netSales`, `cashSales`, `movementIn/Out`, `expectedCash`, `countedCash`, `variance`. (The old `taxTotal`, `qrisSales`, `cardSales` fields were removed.)
- A sale cannot be created without an open session — enforced in `sale.service.checkout`.
