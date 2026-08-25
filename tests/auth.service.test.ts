import { describe, expect, it } from "vitest";
import { createTestContext } from "./helpers/context";

describe("AuthService.login", () => {
  it("berhasil login dengan kredensial admin bawaan", async () => {
    const ctx = createTestContext();
    const result = await ctx.authService.login({
      username: "admin",
      password: "admin123",
    });

    expect(result.token).toBeTruthy();
    expect(result.user.username).toBe("admin");
    expect(result.user.role).toBe("admin");
    expect(result.user).not.toHaveProperty("passwordHash");
  });

  it("menolak password yang salah", async () => {
    const ctx = createTestContext();
    await expect(
      ctx.authService.login({ username: "admin", password: "salah" })
    ).rejects.toMatchObject({ status: 401 });
  });

  it("menolak username yang tidak terdaftar", async () => {
    const ctx = createTestContext();
    await expect(
      ctx.authService.login({ username: "hacker", password: "apapun" })
    ).rejects.toMatchObject({ status: 401 });
  });

  it("menolak pengguna nonaktif", async () => {
    const ctx = createTestContext();
    const kasir = ctx.users.findByUsername("kasir")!;
    ctx.users.update(kasir.id, { isActive: false });

    await expect(
      ctx.authService.login({ username: "kasir", password: "kasir123" })
    ).rejects.toMatchObject({ status: 403 });
  });
});
