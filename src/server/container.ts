import { getDb } from "@/server/db";
import { createAuthService } from "@/server/modules/auth/auth.service";
import { createUserRepository } from "@/server/modules/users/user.repository";
import { createUserService } from "@/server/modules/users/user.service";
import { createProductRepository } from "@/server/modules/products/product.repository";
import { createProductService } from "@/server/modules/products/product.service";
import { createSaleRepository } from "@/server/modules/sales/sale.repository";
import { createSaleService } from "@/server/modules/sales/sale.service";
import { createSettingService } from "@/server/modules/settings/setting.service";
import { createReportService } from "@/server/modules/reports/report.service";
import { createCashRepository } from "@/server/modules/cash/cash.repository";
import { createCashService } from "@/server/modules/cash/cash.service";

export function createContainer() {
  const db = getDb();

  const userRepository = createUserRepository(db);
  const productRepository = createProductRepository(db);
  const saleRepository = createSaleRepository(db);
  const cashRepository = createCashRepository(db);
  const settingService = createSettingService(db);

  return {
    db,
    authService: createAuthService(userRepository),
    userService: createUserService(userRepository),
    productService: createProductService(productRepository),
    saleService: createSaleService({
      db,
      products: productRepository,
      settings: settingService,
      cash: cashRepository,
    }),
    settingService,
    reportService: createReportService(saleRepository, productRepository, db),
    cashService: createCashService({ db, cash: cashRepository, sales: saleRepository }),
  };
}

let cached: ReturnType<typeof createContainer> | null = null;

export function getContainer() {
  if (!cached) cached = createContainer();
  return cached;
}
