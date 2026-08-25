import type { Db } from "@/server/db/connection";

export interface ProductRow {
  id: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  is_active: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface ProductDto {
  id: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  isActive: boolean;
  createdAt: string | null;
}

export interface ListProductsFilter {
  search?: string;
  includeInactive: boolean;
  page: number;
  pageSize: number;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface CreateProductValues {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface UpdateProductValues extends Partial<CreateProductValues> {
  isActive?: boolean;
}

export interface ProductRepository {
  list(filter: ListProductsFilter): Paginated<ProductRow>;
  findById(id: number): ProductRow | undefined;
  findBySku(sku: string, excludeId?: number): ProductRow | undefined;
  create(values: CreateProductValues): ProductRow;
  update(id: number, values: UpdateProductValues): ProductRow | undefined;
  countLowStock(threshold: number): number;
  countActive(): number;
}

export function toProductDto(row: ProductRow): ProductDto {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category,
    price: row.price,
    stock: row.stock,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
  };
}

export function createProductRepository(db: Db): ProductRepository {
  const buildWhere = (filter: ListProductsFilter): { where: string; params: unknown[] } => {
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (!filter.includeInactive) clauses.push("is_active = 1");
    if (filter.search) {
      clauses.push("(name LIKE ? OR sku LIKE ?)");
      const term = `%${filter.search}%`;
      params.push(term, term);
    }
    return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
  };

  return {
    list(filter: ListProductsFilter): Paginated<ProductRow> {
      const { where, params } = buildWhere(filter);
      const total = (
        db.prepare(`SELECT COUNT(*) AS c FROM products ${where}`).get(...params) as {
          c: number;
        }
      ).c;
      const offset = (filter.page - 1) * filter.pageSize;
      const rows = db
        .prepare(
          `SELECT * FROM products ${where} ORDER BY name ASC LIMIT ? OFFSET ?`
        )
        .all(...params, filter.pageSize, offset) as ProductRow[];

      return {
        data: rows,
        meta: {
          page: filter.page,
          pageSize: filter.pageSize,
          total,
          totalPages: Math.max(1, Math.ceil(total / filter.pageSize)),
        },
      };
    },

    findById(id: number): ProductRow | undefined {
      return db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
        | ProductRow
        | undefined;
    },

    findBySku(sku: string, excludeId?: number): ProductRow | undefined {
      if (excludeId !== undefined) {
        return db
          .prepare("SELECT * FROM products WHERE sku = ? AND id != ?")
          .get(sku, excludeId) as ProductRow | undefined;
      }
      return db.prepare("SELECT * FROM products WHERE sku = ?").get(sku) as
        | ProductRow
        | undefined;
    },

    create(values: CreateProductValues): ProductRow {
      const now = new Date().toISOString();
      const info = db
        .prepare(
          `INSERT INTO products (sku, name, category, price, stock, is_active, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
        )
        .run(values.sku, values.name, values.category, values.price, values.stock, now, now);
      return this.findById(Number(info.lastInsertRowid))!;
    },

    update(id: number, values: UpdateProductValues): ProductRow | undefined {
      const sets: string[] = [];
      const params: unknown[] = [];

      for (const key of ["sku", "name", "category", "price", "stock"] as const) {
        if (values[key] !== undefined) {
          sets.push(`${key} = ?`);
          params.push(values[key]);
        }
      }
      if (values.isActive !== undefined) {
        sets.push("is_active = ?");
        params.push(values.isActive ? 1 : 0);
      }
      if (sets.length === 0) return this.findById(id);

      sets.push("updated_at = ?");
      params.push(new Date().toISOString(), id);

      db.prepare(`UPDATE products SET ${sets.join(", ")} WHERE id = ?`).run(...params);
      return this.findById(id);
    },

    countLowStock(threshold: number): number {
      return (
        db
          .prepare("SELECT COUNT(*) AS c FROM products WHERE is_active = 1 AND stock <= ?")
          .get(threshold) as { c: number }
      ).c;
    },

    countActive(): number {
      return (
        db.prepare("SELECT COUNT(*) AS c FROM products WHERE is_active = 1").get() as {
          c: number;
        }
      ).c;
    },
  };
}
