# products feature — `src/features/products`

TanStack Query hooks + `Product` type for the catalog. Pairs with `src/server/modules/products`.

## Files
- `hooks.ts` — `useProducts`, `useCreateProduct`, `useUpdateProduct`, `useArchiveProduct`, `Product` type.

## API
- `useProducts({ search?, pageSize?, includeInactive? })` → paginated `Product[]`.
- `useCreateProduct()` / `useUpdateProduct()` / `useArchiveProduct()` → mutations. On success they invalidate the `["products"]` query.

## Notes
- `Product`: `{ id, sku, name, category, price, stock, is_active }`.
- Mutations automatically invalidate queries so lists/forms refresh. Prefer these over raw `apiPost`.
- `price` is an integer in the system's base amount. Format for display with `format(amount)`
  from `useCurrencyFormat()` — never hardcode a currency symbol.
