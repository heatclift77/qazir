# sales feature — `src/features/sales`

Client hooks for sales: listing, detail, checkout, and receipt printing.

## Files
- `hooks.ts` — `useSales`, `useSaleDetail`, `useCheckout`, `Sale`, `SaleItem`, `CheckoutPayload` types.
- `use-print-receipt.ts` — `usePrintReceipt()` → `{ printSale, printReceipt(sale) }`. Manages the `.receipt-print` area + `window.print()`.

## API
- `useSales({ search?, page?, pageSize? })` → paginated `Sale[]`.
- `useSaleDetail(id)` → single `Sale` (with `items`) for the detail modal.
- `useCheckout()` → mutation `mutate({ items, paymentMethod?, discount?, amountPaid?, note? })` → `SaleDto`.
- `Sale`: `{ id, receiptNo, subtotal, taxAmount, discount, total, paymentMethod, amountPaid, changeDue, cashierName, note, createdAt, items? }`.

## Notes
- `paymentMethod` is optional and always `"cash"` (server ignores others).
- `usePrintReceipt` renders `<Receipt sale={...}/>` inside a `.receipt-print` container (hidden on screen, shown only when printing via `globals.css` print styles).
- Receipt + X/Z report printing share the `.receipt-print` + `window.print()` pattern.
