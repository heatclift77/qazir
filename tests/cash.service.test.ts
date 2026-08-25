import { beforeEach, describe, expect, it } from "vitest";
import { createTestContext, type TestContext } from "./helpers/context";

const ACTOR = { id: 1, role: "admin" as const, name: "Kasir Uji" };
const CASHIER = { id: 1, name: "Kasir Uji" };

async function seedAndOpen(
  ctx: TestContext,
  openingFloat = 100_000
): Promise<number> {
  ctx.productService.create({
    sku: "SKU-A",
    name: "Produk A",
    category: "",
    price: 10_000,
    stock: 50,
  });
  ctx.settings.setTaxRate(0.1);
  const session = await ctx.cashService.openSession(ACTOR, {
    registerId: ctx.cash.listRegisters()[0].id,
    openingFloat,
  });
  return session.id;
}

async function checkoutCash(ctx: TestContext, quantity: number) {
  const product = ctx.products.findBySku("SKU-A")!;
  return ctx.saleService.checkout(
    {
      items: [{ productId: product.id, quantity }],
      paymentMethod: "cash",
      note: "",
    },
    CASHIER
  );
}

describe("CashService", () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it("membuka sesi kas dengan saldo awal", async () => {
    await seedAndOpen(ctx, 150_000);
    const current = ctx.cashService.currentSession(ACTOR.id)!;

    expect(current.status).toBe("open");
    expect(current.cashierName).toBe("Kasir Uji");
    expect(current.report.openingFloat).toBe(150_000);
    expect(current.report.expectedCash).toBe(150_000);
  });

  it("menolak membuka dua sesi aktif untuk user yang sama", async () => {
    await seedAndOpen(ctx);
    expect(() =>
      ctx.cashService.openSession(ACTOR, {
        registerId: ctx.cash.listRegisters()[0].id,
        openingFloat: 0,
      })
    ).toThrowError(/sesi aktif/);
  });

  it("penjualan tunai menambah kas yang diharapkan & tercatat di payment", async () => {
    const sessionId = await seedAndOpen(ctx, 100_000);

    // 2 × 10.000 = 20.000; pajak 10% = 2.000 → total 22.000.
    await checkoutCash(ctx, 2);

    const report = ctx.cashService.getSessionReport(sessionId, "x");
    expect(report.transactions).toBe(1);
    expect(report.itemsSold).toBe(2);
    expect(report.netSales).toBe(22_000);
    expect(report.cashSales).toBe(22_000);
    expect(report.expectedCash).toBe(122_000);

    // Payment terpisah dari sale dan tersimpan.
    const payments = ctx.db.prepare("SELECT * FROM payments").all() as Array<{
      sale_id: number;
      method: string;
      amount: number;
    }>;
    expect(payments).toHaveLength(1);
    expect(payments[0].method).toBe("cash");
    expect(payments[0].amount).toBe(22_000);

    // Sale terhubung ke sesi.
    const saleRow = ctx.db.prepare("SELECT session_id FROM sales").get() as {
      session_id: number;
    };
    expect(saleRow.session_id).toBe(sessionId);
  });

  it("gerakan kas masuk/keluar mengubah kas yang diharapkan", async () => {
    const sessionId = await seedAndOpen(ctx, 100_000);
    await checkoutCash(ctx, 1); // +11.000

    ctx.cashService.addMovement(ACTOR, {
      sessionId,
      type: "in",
      amount: 50_000,
      note: "Tambah modal",
    });
    ctx.cashService.addMovement(ACTOR, {
      sessionId,
      type: "out",
      amount: 20_000,
      note: "Bensin operasional",
    });

    const report = ctx.cashService.getSessionReport(sessionId, "x");
    // 100.000 + 11.000 + 50.000 − 20.000 = 141.000.
    expect(report.expectedCash).toBe(141_000);
    expect(report.movementIn).toBe(50_000);
    expect(report.movementOut).toBe(20_000);
  });

  it("menutup sesi dengan selisih (variance) sesuai hitungan fisik", async () => {
    const sessionId = await seedAndOpen(ctx, 100_000);
    await checkoutCash(ctx, 1); // expected cash = 111.000

    // Kasir menghitung fisik 110.000 → variance −1.000.
    const zReport = await ctx.cashService.closeSession(ACTOR, sessionId, {
      countedCash: 110_000,
      note: "Setor gantian",
    });

    expect(zReport.countedCash).toBe(110_000);
    expect(zReport.variance).toBe(-1_000);
    expect(zReport.closedAt).toBeTruthy();

    const stored = ctx.cash.findSessionById(sessionId)!;
    expect(stored.status).toBe("closed");
    expect(stored.variance).toBe(-1_000);
  });

  it("z-report hanya tersedia setelah sesi ditutup, x-report kapan pun", async () => {
    const sessionId = await seedAndOpen(ctx);

    expect(() => ctx.cashService.getSessionReport(sessionId, "x")).not.toThrow();
    expect(() => ctx.cashService.getSessionReport(sessionId, "z")).toThrowError();

    await ctx.cashService.closeSession(ACTOR, sessionId, {
      countedCash: 100_000,
      note: "",
    });

    const z = ctx.cashService.getSessionReport(sessionId, "z");
    expect(z.countedCash).toBe(100_000);
    expect(z.variance).toBe(0);
  });

  it("menolak gerakan kas pada sesi yang sudah ditutup", async () => {
    const sessionId = await seedAndOpen(ctx);
    await ctx.cashService.closeSession(ACTOR, sessionId, { countedCash: 100_000, note: "" });

    expect(() =>
      ctx.cashService.addMovement(ACTOR, {
        sessionId,
        type: "in",
        amount: 5_000,
        note: "Terlambat",
      })
    ).toThrowError(/sudah ditutup/);
  });
});
