import type { Db } from "./connection";
import { hashPassword } from "../lib/password";
import type { UserRole } from "../lib/session-types";

function ensureColumn(db: Db, table: string, column: string, definition: string): void {
  const columns = db.pragma(`table_info(${table})`) as Array<{ name: string }>;
  if (!columns.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function migrate(db: Db): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'kasir' CHECK (role IN ('admin', 'kasir')),
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt_no TEXT UNIQUE,
      subtotal INTEGER NOT NULL DEFAULT 0,
      tax_amount INTEGER NOT NULL DEFAULT 0,
      discount INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash', 'qris', 'card')),
      amount_paid INTEGER NOT NULL DEFAULT 0,
      change_due INTEGER NOT NULL DEFAULT 0,
      cashier_id INTEGER REFERENCES users(id),
      cashier_name TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL REFERENCES sales(id),
      product_id INTEGER REFERENCES products(id),
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price INTEGER NOT NULL,
      subtotal INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL REFERENCES sales(id),
      method TEXT NOT NULL CHECK (method IN ('cash', 'qris', 'card')),
      amount INTEGER NOT NULL CHECK (amount >= 0),
      change_due INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cash_registers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cash_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      register_id INTEGER NOT NULL REFERENCES cash_registers(id),
      opened_by INTEGER REFERENCES users(id),
      cashier_name TEXT NOT NULL DEFAULT '',
      opening_float INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
      opened_at TEXT NOT NULL,
      closed_at TEXT,
      counted_cash INTEGER,
      variance INTEGER,
      closing_note TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS cash_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL REFERENCES cash_sessions(id),
      type TEXT NOT NULL CHECK (type IN ('in', 'out')),
      amount INTEGER NOT NULL CHECK (amount > 0),
      note TEXT NOT NULL DEFAULT '',
      created_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
    CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at);
    CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
  `);

  // Kompatibilitas dengan database versi lama.
  ensureColumn(db, "products", "sku", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "products", "category", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "products", "is_active", "INTEGER NOT NULL DEFAULT 1");
  ensureColumn(db, "products", "updated_at", "TEXT");
  ensureColumn(db, "sales", "receipt_no", "TEXT");
  ensureColumn(db, "sales", "subtotal", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "sales", "tax_amount", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "sales", "discount", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "sales", "payment_method", "TEXT NOT NULL DEFAULT 'cash'");
  ensureColumn(db, "sales", "amount_paid", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "sales", "change_due", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "sales", "cashier_id", "INTEGER");
  ensureColumn(db, "sales", "cashier_name", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sales", "note", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sales", "session_id", "INTEGER");

  // Seed
  const now = new Date().toISOString();

  db.prepare(
    "INSERT OR IGNORE INTO settings (key, value) VALUES ('tax_rate', '0.11')"
  ).run();

  const registerCount = (
    db.prepare("SELECT COUNT(*) AS c FROM cash_registers").get() as { c: number }
  ).c;
  if (registerCount === 0) {
    db.prepare(
      "INSERT INTO cash_registers (name, is_active, created_at) VALUES ('Kasir 1', 1, ?)"
    ).run(now);
  }

  const userCount = (db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }).c;
  if (userCount === 0) {
    const insertUser = db.prepare(
      `INSERT INTO users (username, name, role, password_hash, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 1, ?, ?)`
    );
    insertUser.run("admin", "Administrator", "admin", hashPassword(process.env.ADMIN_PASSWORD ?? "admin123"), now, now);
    insertUser.run("kasir", "Kasir Toko", "kasir", hashPassword("kasir123"), now, now);
  }

  const productCount = (db.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number }).c;
  if (productCount === 0) {
    const insertProduct = db.prepare(
      `INSERT INTO products (sku, name, category, price, stock, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
    );
    const samples: Array<[string, string, string, number, number]> = [
      ["SKU-001", "Kopi Susu", "Minuman", 18000, 50],
      ["SKU-002", "Americano", "Minuman", 22000, 40],
      ["SKU-003", "Roti Bakar", "Makanan", 15000, 30],
      ["SKU-004", "Air Mineral", "Minuman", 5000, 100],
    ];
    for (const [sku, name, category, price, stock] of samples) {
      insertProduct.run(sku, name, category, price, stock, now, now);
    }
  }
}

export function assertRole(role: string): UserRole {
  return role === "admin" ? "admin" : "kasir";
}
