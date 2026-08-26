# products module — `src/server/modules/products`

Product catalog for the POS.

## Files
- `product.repository.ts` — `createProductRepository(db)` → `ProductRepository`.
- `product.service.ts` — `createProductService(repo)` → `ProductService`.
- `product.schema.ts` — Zod: `productSchema` (create), `updateProductSchema`, `listProductsQuerySchema`.

## Public API (`ProductService`)
- `list(filter)` with `{ search, category, includeInactive, page, pageSize }` → paginated `Product[]`.
- `findById`, `findBySku`, `create`, `update`, `softArchive` (sets `is_active = 0`), `restore`.

## Notes
- Deletion is a **soft archive** (`is_active = 0`) so historical sales keep their product name.
- `Product` DTO includes `category`, `price` (Rupiah), `stock`, `sku` (unique), `is_active`.
- Low-stock threshold for dashboards is computed at the consumer (e.g. `stock <= 5`); not enforced here.
