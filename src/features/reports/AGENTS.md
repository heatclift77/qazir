# reports feature — `src/features/reports`

Client hooks for dashboard analytics. Pairs with `src/server/modules/reports`.

## Files
- `hooks.ts` — `useReportSummary()`.

## API
- `useReportSummary()` → `{ todayRevenue, todayTransactions, activeProductCount, lowStockCount, topProducts }`.

## Notes
- Drives the dashboard cards and "best sellers" list. On success it returns `undefined` until loaded; callers should guard with `isLoading`/`?? 0`.
- Revenue excludes tax (tax removed server-side).
