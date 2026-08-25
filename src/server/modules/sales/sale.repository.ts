import type { Db } from "@/server/db/connection";
import type { Paginated } from "@/server/modules/products/product.repository";
import type { PaymentMethod } from "./sale.schema";

export interface SaleRow {
  id: number;
  receipt_no: string | null;
  subtotal: number;
  tax_amount: number;
  discount: number;
  total: number;
  payment_method: string;
  amount_paid: number;
  change_due: number;
  cashier_id: number | null;
  cashier_name: string;
  note: string;
  session_id: number | null;
  created_at: string | null;
}

export interface SaleItemRow {
  id: number;
  sale_id: number;
  product_id: number | null;
  product_name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface SaleDto {
  id: number;
  receiptNo: string;
  subtotal: number;
  taxAmount: number;
  discount: number;
  total: number;
  paymentMethod: string;
  amountPaid: number;
  changeDue: number;
  cashierName: string;
  note: string;
  sessionId: number | null;
  createdAt: string | null;
  items?: Array<{
    productId: number | null;
    productName: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
}

export interface InsertSaleValues {
  subtotal: number;
  taxAmount: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  changeDue: number;
  cashierId: number | null;
  cashierName: string;
  note: string;
  sessionId: number;
}

export interface SaleListFilter {
  search?: string;
  page: number;
  pageSize: number;
}

export interface InsertSaleItemValues {
  saleId: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface SaleRepository {
  insert(values: InsertSaleValues): number;
  attachReceiptNo(saleId: number, receiptNo: string): void;
  insertItem(values: InsertSaleItemValues): void;
  findById(id: number): SaleRow | undefined;
  findItemsBySaleId(saleId: number): SaleItemRow[];
  list(filter: SaleListFilter): Paginated<SaleRow>;
  listBySession(sessionId: number): SaleRow[];
  sumQuantityBySale(saleId: number): number;
  sumToday(): { revenue: number; transactions: number };
}

export function createSaleRepository(db: Db): SaleRepository {
  const insertSaleStmt = db.prepare(
    `INSERT INTO sales (
       receipt_no, subtotal, tax_amount, discount, total, payment_method,
       amount_paid, change_due, cashier_id, cashier_name, note, session_id, created_at
     ) VALUES ('', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertItemStmt = db.prepare(
    `INSERT INTO sale_items (sale_id, product_id, product_name, quantity, price, subtotal)
     VALUES (?, ?, ?, ?, ?, ?)`
  );

  return {
    insert(values: InsertSaleValues): number {
      const info = insertSaleStmt.run(
        values.subtotal,
        values.taxAmount,
        values.discount,
        values.total,
        values.paymentMethod,
        values.amountPaid,
        values.changeDue,
        values.cashierId,
        values.cashierName,
        values.note,
        values.sessionId,
        new Date().toISOString()
      );
      return Number(info.lastInsertRowid);
    },

    attachReceiptNo(saleId: number, receiptNo: string): void {
      db.prepare("UPDATE sales SET receipt_no = ? WHERE id = ?").run(receiptNo, saleId);
    },

    insertItem(values: InsertSaleItemValues): void {
      insertItemStmt.run(
        values.saleId,
        values.productId,
        values.productName,
        values.quantity,
        values.price,
        values.subtotal
      );
    },

    findById(id: number): SaleRow | undefined {
      return db.prepare("SELECT * FROM sales WHERE id = ?").get(id) as
        | SaleRow
        | undefined;
    },

    findItemsBySaleId(saleId: number): SaleItemRow[] {
      return db
        .prepare("SELECT * FROM sale_items WHERE sale_id = ? ORDER BY id ASC")
        .all(saleId) as SaleItemRow[];
    },

    list(filter: SaleListFilter): Paginated<SaleRow> {
      let where = "";
      const params: unknown[] = [];
      if (filter.search) {
        where = "WHERE (s.receipt_no LIKE ? OR s.cashier_name LIKE ?)";
        const term = `%${filter.search}%`;
        params.push(term, term);
      }

      const total = (
        db.prepare(`SELECT COUNT(*) AS c FROM sales s ${where}`).get(...params) as {
          c: number;
        }
      ).c;

      const rows = db
        .prepare(
          `SELECT s.* FROM sales s ${where}
           ORDER BY s.created_at DESC, s.id DESC LIMIT ? OFFSET ?`
        )
        .all(...params, filter.pageSize, (filter.page - 1) * filter.pageSize) as SaleRow[];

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

    listBySession(sessionId: number): SaleRow[] {
      return db
        .prepare("SELECT * FROM sales WHERE session_id = ? ORDER BY id ASC")
        .all(sessionId) as SaleRow[];
    },

    sumQuantityBySale(saleId: number): number {
      return (
        db
          .prepare("SELECT COALESCE(SUM(quantity), 0) AS q FROM sale_items WHERE sale_id = ?")
          .get(saleId) as { q: number }
      ).q;
    },

    sumToday(): { revenue: number; transactions: number } {
      return db
        .prepare(
          `SELECT COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS transactions
           FROM sales WHERE date(created_at, 'localtime') = date('now', 'localtime')`
        )
        .get() as { revenue: number; transactions: number };
    },
  };
}
