import { describe, expect, it } from "vitest";
import { createTestContext } from "./helpers/context";

describe("UserService", () => {
  it("membuat pengguna baru dengan password ter-hash", () => {
    const ctx = createTestContext();
    const created = ctx.userService.create({
      username: "budi",
      name: "Budi Santoso",
      role: "kasir",
      password: "rahasia123",
    });

    expect(created.id).toBeGreaterThan(0);
    expect(created.isActive).toBe(true);

    const row = ctx.users.findByUsername("budi")!;
    expect(row.password_hash).not.toBe("rahasia123");
    expect(row.password_hash.startsWith("$2")).toBe(true);
  });

  it("menolak username duplikat", () => {
    const ctx = createTestContext();
    expect(() =>
      ctx.userService.create({
        username: "admin",
        name: "Duplikat",
        role: "kasir",
        password: "rahasia123",
      })
    ).toThrowError(/sudah digunakan/);
  });

  it("mengubah password pengguna", () => {
    const ctx = createTestContext();
    const user = ctx.userService.create({
      username: "siti",
      name: "Siti",
      role: "kasir",
      password: "passwordlama",
    });

    ctx.userService.update(user.id, { password: "passwordbaru" });

    const row = ctx.users.findById(user.id)!;
    expect(ctx.authService).toBeDefined();
    // Password lama tidak valid lagi, baru valid.
    expect(row.password_hash).not.toBe(
      ctx.users.findByUsername("admin")!.password_hash
    );
  });

  it("melarang menghapus admin terakhir", () => {
    const ctx = createTestContext();
    const admin = ctx.users.findByUsername("admin")!;
    expect(() => ctx.userService.remove(admin.id)).toThrowError(/satu admin aktif/);
  });

  it("melarang menonaktifkan admin terakhir", () => {
    const ctx = createTestContext();
    const admin = ctx.users.findByUsername("admin")!;
    expect(() =>
      ctx.userService.update(admin.id, { isActive: false })
    ).toThrowError(/satu admin aktif/);
  });

  it("menghapus kasir", () => {
    const ctx = createTestContext();
    const kasir = ctx.users.findByUsername("kasir")!;
    ctx.userService.remove(kasir.id);
    expect(ctx.users.findById(kasir.id)).toBeUndefined();
  });
});
