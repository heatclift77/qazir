import { createDatabase, type Db } from "@/server/db/connection";
import { migrate } from "@/server/db/migrate";
import { createUserRepository, type UserRepository } from "@/server/modules/users/user.repository";
import { createUserService, type UserService } from "@/server/modules/users/user.service";
import { createAuthService, type AuthService } from "@/server/modules/auth/auth.service";
import {
  createProductRepository,
  type ProductRepository,
} from "@/server/modules/products/product.repository";
import { createProductService, type ProductService } from "@/server/modules/products/product.service";
import { createSettingService, type SettingService } from "@/server/modules/settings/setting.service";
import { createSaleService, type SaleService } from "@/server/modules/sales/sale.service";
import { createSaleRepository } from "@/server/modules/sales/sale.repository";
import {
  createCashRepository,
  type CashRepository,
} from "@/server/modules/cash/cash.repository";
import { createCashService, type CashService } from "@/server/modules/cash/cash.service";

export interface TestContext {
  db: Db;
  users: UserRepository;
  userService: UserService;
  authService: AuthService;
  products: ProductRepository;
  productService: ProductService;
  settings: SettingService;
  cash: CashRepository;
  cashService: CashService;
  saleService: SaleService;
}

export function createTestContext(): TestContext {
  const db = createDatabase(":memory:");
  migrate(db);

  const users = createUserRepository(db);
  const products = createProductRepository(db);
  const settings = createSettingService(db);
  const cash = createCashRepository(db);
  const sales = createSaleRepository(db);

  return {
    db,
    users,
    userService: createUserService(users),
    authService: createAuthService(users),
    products,
    productService: createProductService(products),
    settings,
    cash,
    cashService: createCashService({ db, cash, sales }),
    saleService: createSaleService({ db, products, settings, cash }),
  };
}
