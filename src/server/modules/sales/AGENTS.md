# sales module — `src/server/modules/sales`

A Sale = one transaction linked to a CashSession, with line items and a separate Payment.

## Files
- `sale.repository.ts` — `createSaleRepository(db)` → `SaleRepository` (incl. `SaleDto`, `SaleItemRowLike`, `listBySession`, `sumQuantityBySale`).
- `sale.service.ts` — `createSaleService({ db, products, cash })` → `SaleService`.
- `sale.schema.ts` — Zod: `checkoutSchema`, `listSalesQuerySchema`, `PaymentMethod` (`"cash"` only — QRIS/card removed).

## Public API (`SaleService`)
- `checkout(input, cashier)` → `SaleDto`. **Requires an open CashSession** for the cashier (throws `HttpError(409)` otherwise).
  - Creates the sale row, sale items, and a `payments` row. Computes `total = subtotal − discount` (tax is 0 / removed).
  - For cash: `amountPaid` defaults to `total`; throws `400` if `amountPaid < total`.
- `list(filter)` → paginated `SaleDto`. `getDetail(id)` → `SaleDto` with `items`.

## Notes
- `session_id` is mandatory on every sale (FK to `cash_sessions`).
- `tax_amount` column still exists in the DB for backward compatibility but is always `0` and never displayed.
- Payment method is currently always `"cash"`; the `payments` table exists so other methods can be added later.
