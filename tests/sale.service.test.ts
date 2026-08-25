import { beforeEach, describe, expect, it } from "vitest";
import { createTestContext, type TestContext } from "./helpers/context";

function seedProducts(ctx: TestContext): Array<{ id: number; price: number }> {
  const a = ctx.productService.create({
    sku: "SKU-A",
    name: "Produk A",
    category: "",
    price: 10_000,
    stock: 10,
  });
  const b = ctx.productService.create({
    sku: "SKU-B",
    name: "Produk B",
    category: "",
    price: 20_000,
    stock: 5,
  });
  return [a, b].map((p) => ({ id: p.id, price: p.price }));
}

const CASHIER = { id: 1, name: "Kasir Uji" };
const ACTOR = { id: 1, role: "admin" as const, name: "Kasir Uji" };

async function openSession(ctx: TestContext, openingFloat = 100_000): Promise<number> {
  const session = await ctx.cashService.openSession(ACTOR, {
    registerId: ctx.cash.listRegisters()[0].id,
    openingFloat,
  });
  return session.id;
}

describe("SaleService.checkout", () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
    ctx.settings.setTaxRate(0.1);
  });

  it("memproses transaksi tunai dengan perhitungan benar", async () => {
    const [a] = seedProducts(ctx);
    await openSession(ctx);

    const sale = await ctx.saleService.checkout(
      {
        items: [{ productId: a.id, quantity: 2 }],
        paymentMethod: "cash",
        discount: 0,
        amountPaid: 50_000,
        note: "",
      },
      CASHIER
    );

    // Subtotal 2 × 10.000 = 20.000; pajak 10% = 2.000; total = 22.000.
    expect(sale.subtotal).toBe(20_000);
    expect(sale.taxAmount).toBe(2_000);
    expect(sale.total).toBe(22_000);
    expect(sale.amountPaid).toBe(50_000);
    expect(sale.changeDue).toBe(28_000);
    expect(sale.receiptNo).toMatch(/^INV-\d{8}-\d{5}$/);
    expect(sale.cashierName).toBe(CASHIER.name);
    expect(sale.items).toHaveLength(1);
  });

  it("menerapkan diskon sebelum pajak", async () => {
    const [a] = seedProducts(ctx);
    await openSession(ctx);

    const sale = await ctx.saleService.checkout(
      {
        items: [{ productId: a.id, quantity: 1 }],
        paymentMethod: "qris",
        discount: 2_000,
        note: "",
      },
      CASHIER
    );

    // (10.000 − 2.000) = 8.000; pajak 10% = 800; total = 8.800.
    expect(sale.subtotal).toBe(10_000);
    expect(sale.discount).toBe(2_000);
    expect(sale.taxAmount).toBe(800);
    expect(sale.total).toBe(8_800);
  });

  it("mengurangi stok produk setelah transaksi", async () => {
    const [a, b] = seedProducts(ctx);
    await openSession(ctx);

    await ctx.saleService.checkout(
      {
        items: [
          { productId: a.id, quantity: 3 },
          { productId: b.id, quantity: 2 },
        ],
        paymentMethod: "card",
        note: "",
      },
      CASHIER
    );

    expect(ctx.products.findById(a.id)!.stock).toBe(7);
    expect(ctx.products.findById(b.id)!.stock).toBe(3);
  });

  it("menolak transaksi saat stok tidak mencukupi", async () => {
    const [, b] = seedProducts(ctx);
    await openSession(ctx);

    await expect(
      ctx.saleService.checkout(
        {
          items: [{ productId: b.id, quantity: 99 }],
          paymentMethod: "cash",
          note: "",
        },
        CASHIER
      )
    ).rejects.toMatchObject({ status: 400 });

    // Stok tidak berubah.
    expect(ctx.products.findById(b.id)!.stock).toBe(5);
  });

  it("menolak pembayaran tunai kurang dari total", async () => {
    const [a] = seedProducts(ctx);
    await openSession(ctx);

    await expect(
      ctx.saleService.checkout(
        {
          items: [{ productId: a.id, quantity: 1 }],
          paymentMethod: "cash",
          amountPaid: 1_000,
          note: "",
        },
        CASHIER
      )
    ).rejects.toMatchObject({ status: 400 });
  });

  it("menolak produk yang tidak ada", async () => {
    await openSession(ctx);
    await expect(
      ctx.saleService.checkout(
        {
          items: [{ productId: 9999, quantity: 1 }],
          paymentMethod: "cash",
          note: "",
        },
        CASHIER
      )
    ).rejects.toMatchObject({ status: 404 });
  });

  it("mencatat riwayat dan detail transaksi", async () => {
    const [a] = seedProducts(ctx);
    await openSession(ctx);
    const sale = await ctx.saleService.checkout(
      {
        items: [{ productId: a.id, quantity: 1 }],
        paymentMethod: "cash",
        note: "",
      },
      CASHIER
    );

    const list = await ctx.saleService.list({ page: 1, pageSize: 10 });
    expect(list.meta.total).toBe(1);
    expect(list.data[0].receiptNo).toBe(sale.receiptNo);

    const detail = await ctx.saleService.getDetail(sale.id);
    expect(detail.items![0].productName).toBe("Produk A");
  });

  it("menolak checkout tanpa sesi kas aktif", async () => {
    const [a] = seedProducts(ctx);

    await expect(
      ctx.saleService.checkout(
        {
          items: [{ productId: a.id, quantity: 1 }],
          paymentMethod: "cash",
          note: "",
        },
        CASHIER
      )
    ).rejects.toMatchObject({ status: 409 });
  });
});
