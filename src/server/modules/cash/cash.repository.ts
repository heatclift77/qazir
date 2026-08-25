import type { Db } from "@/server/db/connection";
import type { Paginated } from "@/server/modules/products/product.repository";
import type { PaymentMethod } from "@/server/modules/sales/sale.schema";

export interface CashRegisterRow {
  id: number;
  name: string;
  is_active: number;
  created_at: string | null;
}

export interface CashSessionRow {
  id: number;
  register_id: number;
  register_name?: string;
  opened_by: number | null;
  cashier_name: string;
  opening_float: number;
  status: "open" | "closed" | string;
  opened_at: string | null;
  closed_at: string | null;
  counted_cash: number | null;
  variance: number | null;
  closing_note: string | null;
}

export interface CashMovementRow {
  id: number;
  session_id: number;
  type: "in" | "out" | string;
  amount: number;
  note: string;
  created_by: number | null;
  creator_name?: string;
  created_at: string | null;
}

export interface PaymentRow {
  id: number;
  sale_id: number;
  method: PaymentMethod | string;
  amount: number;
  change_due: number;
  created_at: string | null;
}

export interface CreateSessionValues {
  registerId: number;
  openedBy: number;
  cashierName: string;
  openingFloat: number;
}

export interface InsertMovementValues {
  sessionId: number;
  type: "in" | "out";
  amount: number;
  note: string;
  createdBy: number;
}

export interface InsertPaymentValues {
  saleId: number;
  method: PaymentMethod;
  amount: number;
  changeDue: number;
}

export interface ListSessionsFilter {
  status?: "open" | "closed";
  page: number;
  pageSize: number;
}

export interface CashRepository {
  // Register
  listRegisters(): CashRegisterRow[];
  findRegisterById(id: number): CashRegisterRow | undefined;
  createRegister(name: string): CashRegisterRow;

  // Session
  createSession(values: CreateSessionValues): number;
  findSessionById(id: number): CashSessionRow | undefined;
  findOpenSessionByUser(userId: number): CashSessionRow | undefined;
  closeSession(
    id: number,
    values: { countedCash: number; variance: number; note: string }
  ): void;
  listSessions(filter: ListSessionsFilter): Paginated<CashSessionRow>;

  // Movement
  insertMovement(values: InsertMovementValues): void;
  listMovementsBySession(sessionId: number): CashMovementRow[];

  // Payment
  insertPayment(values: InsertPaymentValues): void;
}

export function createCashRepository(db: Db): CashRepository {
  return {
    listRegisters(): CashRegisterRow[] {
      return db
        .prepare("SELECT * FROM cash_registers WHERE is_active = 1 ORDER BY name ASC")
        .all() as CashRegisterRow[];
    },

    findRegisterById(id: number): CashRegisterRow | undefined {
      return db.prepare("SELECT * FROM cash_registers WHERE id = ?").get(id) as
        | CashRegisterRow
        | undefined;
    },

    createRegister(name: string): CashRegisterRow {
      const info = db
        .prepare("INSERT INTO cash_registers (name, is_active, created_at) VALUES (?, 1, ?)")
        .run(name, new Date().toISOString());
      return this.findRegisterById(Number(info.lastInsertRowid))!;
    },

    createSession(values: CreateSessionValues): number {
      const info = db
        .prepare(
          `INSERT INTO cash_sessions (register_id, opened_by, cashier_name, opening_float, status, opened_at)
           VALUES (?, ?, ?, ?, 'open', ?)`
        )
        .run(
          values.registerId,
          values.openedBy,
          values.cashierName,
          values.openingFloat,
          new Date().toISOString()
        );
      return Number(info.lastInsertRowid);
    },

    findSessionById(id: number): CashSessionRow | undefined {
      return db
        .prepare(
          `SELECT cs.*, cr.name AS register_name
           FROM cash_sessions cs JOIN cash_registers cr ON cr.id = cs.register_id
           WHERE cs.id = ?`
        )
        .get(id) as CashSessionRow | undefined;
    },

    findOpenSessionByUser(userId: number): CashSessionRow | undefined {
      return (
        db
          .prepare(
            `SELECT cs.*, cr.name AS register_name
             FROM cash_sessions cs JOIN cash_registers cr ON cr.id = cs.register_id
             WHERE cs.opened_by = ? AND cs.status = 'open'
             ORDER BY cs.id DESC LIMIT 1`
          )
          .get(userId) as CashSessionRow | undefined
      );
    },

    closeSession(
      id: number,
      values: { countedCash: number; variance: number; note: string }
    ): void {
      db.prepare(
        `UPDATE cash_sessions
         SET status = 'closed', closed_at = ?, counted_cash = ?, variance = ?, closing_note = ?
         WHERE id = ?`
      ).run(new Date().toISOString(), values.countedCash, values.variance, values.note, id);
    },

    listSessions(filter: ListSessionsFilter): Paginated<CashSessionRow> {
      const where =
        filter.status !== undefined ? "WHERE cs.status = ?" : "";
      const params: unknown[] = filter.status !== undefined ? [filter.status] : [];

      const total = (
        db.prepare(`SELECT COUNT(*) AS c FROM cash_sessions cs ${where}`).get(...params) as {
          c: number;
        }
      ).c;

      const rows = db
        .prepare(
          `SELECT cs.*, cr.name AS register_name
           FROM cash_sessions cs JOIN cash_registers cr ON cr.id = cs.register_id
           ${where} ORDER BY cs.id DESC LIMIT ? OFFSET ?`
        )
        .all(...params, filter.pageSize, (filter.page - 1) * filter.pageSize) as CashSessionRow[];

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

    insertMovement(values: InsertMovementValues): void {
      db.prepare(
        `INSERT INTO cash_movements (session_id, type, amount, note, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(
        values.sessionId,
        values.type,
        values.amount,
        values.note,
        values.createdBy,
        new Date().toISOString()
      );
    },

    listMovementsBySession(sessionId: number): CashMovementRow[] {
      return db
        .prepare(
          `SELECT m.*, u.name AS creator_name
           FROM cash_movements m LEFT JOIN users u ON u.id = m.created_by
           WHERE m.session_id = ? ORDER BY m.id DESC`
        )
        .all(sessionId) as CashMovementRow[];
    },

    insertPayment(values: InsertPaymentValues): void {
      db.prepare(
        `INSERT INTO payments (sale_id, method, amount, change_due, created_at)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        values.saleId,
        values.method,
        values.amount,
        values.changeDue,
        new Date().toISOString()
      );
    },
  };
}
