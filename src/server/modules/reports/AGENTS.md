# reports module — `src/server/modules/reports`

Aggregated read-only analytics used by the dashboard.

## Files
- `report.service.ts` — `createReportService(saleRepository, productRepository, db)` → `ReportService`.

## Public API (`ReportService`)
- `summary()` → dashboard data: `todayRevenue`, `todayTransactions`, `activeProductCount`, `lowStockCount`, `topProducts` (last 30 days).

## Notes
- Pure aggregation over `sales`, `sale_items`, `products`. No writes.
- "Today" is computed from `created_at` timestamp strings (ISO). Keep that convention when changing date filters.
- No tax figures (tax removed): revenue = `SUM(total)`.
