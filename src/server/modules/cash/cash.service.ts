import { HttpError } from "@/server/lib/http";
import type { Db } from "@/server/db/connection";
import type { SaleRepository } from "@/server/modules/sales/sale.repository";
import type { CashMovementRow, CashRegisterRow, CashRepository, CashSessionRow } from "./cash.repository";

export interface SessionReport {
  sessionId: number;
  registerName: string;
  cashierName: string;
  status: string;
  openedAt: string | null;
  closedAt: string | null;
  openingFloat: number;
  transactions: number;
  itemsSold: number;
  grossSales: number;
  discountTotal: number;
  taxTotal: number;
  netSales: number;
  cashSales: number;
  qrisSales: number;
  cardSales: number;
  movementIn: number;
  movementOut: number;
  expectedCash: number;
  countedCash: number | null;
  variance: number | null;
}

export interface CashSessionDto {
  id: number;
  registerId: number;
  registerName: string;
  cashierName: string;
  openingFloat: number;
  status: string;
  openedAt: string | null;
  closedAt: string | null;
  countedCash: number | null;
  variance: number | null;
  closingNote: string;
  report: SessionReport;
}

export interface Actor {
  id: number;
  role: "admin" | "kasir";
  name: string;
}

export interface CashService {
  listRegisters(): CashRegisterRow[];
  createRegister(name: string): CashRegisterRow;
  currentSession(userId: number): CashSessionDto | null;
  openSession(actor: Actor, input: { registerId: number; openingFloat: number }): CashSessionDto;
  addMovement(
    actor: Actor,
    input: { sessionId: number; type: "in" | "out"; amount: number; note: string }
  ): void;
  closeSession(
    actor: Actor,
    sessionId: number,
    input: { countedCash: number; note: string }
  ): SessionReport;
  getSessionReport(sessionId: number, kind: "x" | "z"): SessionReport;
  listSessions(filter: { page: number; pageSize: number }): Promise<{ data: CashSessionDto[]; meta: { page: number; pageSize: number; total: number; totalPages: number } }>;
  listMovements(sessionId: number): CashMovementRow[];
  getOpenSessionOrThrow(userId: number): CashSessionRow;
}

export interface CashServiceDeps {
  db: Db;
  cash: CashRepository;
  sales: SaleRepository;
}

export function createCashService(deps: CashServiceDeps): CashService {
  function buildReport(session: CashSessionRow): SessionReport {
    const payments = sessionPayments(session.id);
    const movements = deps.cash.listMovementsBySession(session.id);

    let transactions = 0;
    let itemsSold = 0;
    let grossSales = 0;
    let discountTotal = 0;
    let taxTotal = 0;
    let netSales = 0;

    const saleRows = deps.sales.listBySession(session.id);
    for (const s of saleRows) {
      transactions += 1;
      itemsSold += deps.sales.sumQuantityBySale(s.id);
      grossSales += s.subtotal;
      discountTotal += s.discount ?? 0;
      taxTotal += s.tax_amount;
      netSales += s.total;
    }

    const methodTotals = { cash: 0, qris: 0, card: 0 };
    let cashNet = 0;
    for (const p of payments) {
      if (p.method in methodTotals) {
        methodTotals[p.method as keyof typeof methodTotals] += p.amount - p.change_due;
      }
      if (p.method === "cash") cashNet += p.amount - p.change_due;
    }

    const movementIn = movements
      .filter((m) => m.type === "in")
      .reduce((sum, m) => sum + m.amount, 0);
    const movementOut = movements
      .filter((m) => m.type === "out")
      .reduce((sum, m) => sum + m.amount, 0);

    const expectedCash = session.opening_float + cashNet + movementIn - movementOut;

    return {
      sessionId: session.id,
      registerName: session.register_name ?? "-",
      cashierName: session.cashier_name,
      status: session.status,
      openedAt: session.opened_at,
      closedAt: session.closed_at,
      openingFloat: session.opening_float,
      transactions,
      itemsSold,
      grossSales,
      discountTotal,
      taxTotal,
      netSales,
      cashSales: cashNet,
      qrisSales: methodTotals.qris,
      cardSales: methodTotals.card,
      movementIn,
      movementOut,
      expectedCash,
      countedCash: session.counted_cash,
      variance: session.variance,
    };
  }

  /** Total uang tunai fisik yang seharusnya ada di laci. */
  function sessionPayments(sessionId: number) {
    return deps.db
      .prepare(
        `SELECT p.* FROM payments p JOIN sales s ON s.id = p.sale_id WHERE s.session_id = ?`
      )
      .all(sessionId) as Array<{
      id: number;
      sale_id: number;
      method: string;
      amount: number;
      change_due: number;
    }>;
  }

  function toDto(row: CashSessionRow): CashSessionDto {
    return {
      id: row.id,
      registerId: row.register_id,
      registerName: row.register_name ?? "-",
      cashierName: row.cashier_name,
      openingFloat: row.opening_float,
      status: row.status,
      openedAt: row.opened_at,
      closedAt: row.closed_at,
      countedCash: row.counted_cash,
      variance: row.variance,
      closingNote: row.closing_note ?? "",
      report: buildReport(row),
    };
  }

  function assertCanManage(actor: Actor, session: CashSessionRow): void {
    if (actor.role !== "admin" && session.opened_by !== actor.id) {
      throw new HttpError(403, "Anda tidak memiliki akses ke sesi ini");
    }
  }

  return {
    listRegisters(): CashRegisterRow[] {
      return deps.cash.listRegisters();
    },

    createRegister(name: string): CashRegisterRow {
      return deps.cash.createRegister(name);
    },

    currentSession(userId: number): CashSessionDto | null {
      const session = deps.cash.findOpenSessionByUser(userId);
      return session ? toDto(session) : null;
    },

    openSession(actor, input): CashSessionDto {
      const existing = deps.cash.findOpenSessionByUser(actor.id);
      if (existing) {
        throw new HttpError(409, `Anda masih memiliki sesi aktif di ${existing.register_name}. Tutup dulu sesi tersebut.`);
      }
      const register = deps.cash.findRegisterById(input.registerId);
      if (!register || register.is_active !== 1) {
        throw new HttpError(404, "Register kas tidak ditemukan atau tidak aktif");
      }
      const id = deps.cash.createSession({
        registerId: register.id,
        openedBy: actor.id,
        cashierName: actor.name,
        openingFloat: input.openingFloat,
      });
      const session = deps.cash.findSessionById(id)!;
      return toDto(session);
    },

    addMovement(actor, input): void {
      const session = deps.cash.findSessionById(input.sessionId);
      if (!session) throw new HttpError(404, "Sesi kas tidak ditemukan");
      assertCanManage(actor, session);
      if (session.status !== "open") {
        throw new HttpError(409, "Sesi sudah ditutup, tidak bisa menambah gerakan kas");
      }
      deps.cash.insertMovement({
        sessionId: session.id,
        type: input.type,
        amount: input.amount,
        note: input.note,
        createdBy: actor.id,
      });
    },

    closeSession(actor, sessionId, input): SessionReport {
      const session = deps.cash.findSessionById(sessionId);
      if (!session) throw new HttpError(404, "Sesi kas tidak ditemukan");
      assertCanManage(actor, session);
      if (session.status !== "open") {
        throw new HttpError(409, "Sesi ini sudah ditutup sebelumnya");
      }

      const report = buildReport(session);
      const variance = input.countedCash - report.expectedCash;
      deps.cash.closeSession(session.id, {
        countedCash: input.countedCash,
        variance,
        note: input.note,
      });

      const closed = deps.cash.findSessionById(session.id)!;
      return { ...report, countedCash: input.countedCash, variance, closedAt: closed.closed_at ?? null };
    },

    getSessionReport(sessionId: number, kind: "x" | "z"): SessionReport {
      const session = deps.cash.findSessionById(sessionId);
      if (!session) throw new HttpError(404, "Sesi kas tidak ditemukan");

      if (kind === "z") {
        // Z-report adalah laporan penutupan; hanya valid untuk sesi yang sudah ditutup.
        if (session.status !== "closed") {
          throw new HttpError(400, "Z-report hanya tersedia setelah sesi ditutup. Gunakan X-report.");
        }
        return buildReport(session);
      }
      // X-report dapat dicetak kapan pun selama sesi berjalan (read-only, tidak menutup sesi).
      return buildReport(session);
    },

    async listSessions(filter) {
      const result = deps.cash.listSessions(filter);
      return { ...result, data: result.data.map(toDto) };
    },

    listMovements(sessionId: number): CashMovementRow[] {
      return deps.cash.listMovementsBySession(sessionId);
    },

    getOpenSessionOrThrow(userId: number): CashSessionRow {
      const session = deps.cash.findOpenSessionByUser(userId);
      if (!session) {
        throw new HttpError(409, "Anda belum membuka sesi kas. Buka sesi terlebih dahulu di menu Kas.");
      }
      return session;
    },
  };
}
