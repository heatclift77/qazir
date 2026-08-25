import { describe, expect, it } from "vitest";
import { createTestContext } from "./helpers/context";

describe("ProductService", () => {
  it("membuat produk baru", () => {
    const ctx = createTestContext();
    const product = ctx.productService.create({
      sku: "SKU-TST",
      name: "Produk Uji",
      category: "Umum",
      price: 10_000,
      stock: 20,
    });

    expect(product.id).toBeGreaterThan(0);
    expect(product.isActive).toBe(true);
    expect(ctx.products.findById(product.id)).toBeDefined();
  });

  it("menolak SKU duplikat", () => {
    const ctx = createTestContext();
    // Seed migrasi sudah membuat SKU-001.
    expect(() =>
      ctx.productService.create({
        sku: "SKU-001",
        name: "Duplikat",
        category: "",
        price: 100,
        stock: 1,
      })
    ).toThrowError(/sudah digunakan/);
  });

  it("memperbarui sebagian data produk", () => {
    const ctx = createTestContext();
    const product = ctx.productService.create({
      sku: "SKU-PATCH",
      name: "Nama Awal",
      category: "",
      price: 5_000,
      stock: 10,
    });

    const updated = ctx.productService.update(product.id, { price: 7_500 });
    expect(updated.price).toBe(7_500);
    expect(updated.name).toBe("Nama Awal");
  });

  it("mengarsipkan produk (soft delete)", () => {
    const ctx = createTestContext();
    const product = ctx.productService.create({
      sku: "SKU-ARC",
      name: "Produk Arsip",
      category: "",
      price: 3_000,
      stock: 5,
    });

    ctx.productService.archive(product.id);

    expect(ctx.products.findById(product.id)!.is_active).toBe(0);
    // Tidak muncul di daftar aktif.
    const list = ctx.products.list({
      includeInactive: false,
      page: 1,
      pageSize: 50,
    });
    expect(list.data.find((p) => p.id === product.id)).toBeUndefined();
  });

  it("mencari produk berdasarkan nama", () => {
    const ctx = createTestContext();
    const result = ctx.products.list({
      search: "kopi",
      includeInactive: false,
      page: 1,
      pageSize: 50,
    });
    expect(result.data.length).toBeGreaterThan(0);
    expect(result.data.every((p) => p.name.toLowerCase().includes("kopi"))).toBe(true);
  });
});
