/**
 * Registry bahasa (i18n) — dibuat modular agar menambah bahasa baru cukup
 * dengan menambahkan satu entri ke SUPPORTED_LOCALES dan satu objek ke MESSAGES.
 *
 * Aturan penambahan bahasa baru:
 *   1. Tambahkan { code, label } ke SUPPORTED_LOCALES (urutan bebas).
 *   2. Tambahkan terjemahan ke MESSAGES dengan tipe Messages (sama persis dengan `en`)
 *      sehingga TypeScript memaksa semua kunci terjemahan lengkap.
 *   3. (Opsional) ubah DEFAULT_LOCALE.
 */

export const SUPPORTED_LOCALES = [
  { code: "id", label: "Indonesia" },
  { code: "en", label: "English" },
] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number]["code"];

export const DEFAULT_LOCALE: Locale = "id";

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    SUPPORTED_LOCALES.some((l) => l.code === value)
  );
}

export function localeLabel(locale: Locale): string {
  return SUPPORTED_LOCALES.find((l) => l.code === locale)?.label ?? locale;
}

/** Bentuk terjemahan acuan (English). Semua bahasa lain harus cocok bentuknya. */
const en = {
  common: {
    save: "Save",
    cancel: "Cancel",
    add: "Add",
    edit: "Edit",
    delete: "Delete",
    print: "Print",
    search: "Search",
    close: "Close",
    confirm: "Confirm",
    back: "Back",
    loading: "Loading…",
    actions: "Actions",
    none: "None",
    all: "All",
    yes: "Yes",
    no: "No",
  },
  nav: {
    dashboard: "Dashboard",
    cashier: "Cashier",
    cash: "Cash",
    products: "Products",
    sales: "Sales",
    users: "Users",
    settings: "Settings",
  },
  app: {
    brand: "Qazir POS",
    tagline: "Retail Cashier",
    logout: "Logout",
    openMenu: "Open menu",
    role: "Role",
  },
  login: {
    title: "Sign in to your account",
    subtitle: "Qazir POS — retail cashier application",
    username: "Username",
    password: "Password",
    submit: "Sign in",
    error: "Username or password is incorrect",
    demoTitle: "Demo accounts",
    demoAdmin: "Admin",
    demoCashier: "Cashier",
  },
  settings: {
    title: "Settings",
    subtitle: "Application preferences",
    language: "Language",
    languageDesc: "Choose the display language used across the application.",
    selectLanguage: "Select language",
    currency: "Currency",
    currencyDesc: "Choose the currency used to display all amounts.",
    selectCurrency: "Select currency",
    saved: "Language updated",
  },
  dashboard: {
    title: "Dashboard",
    subtitle: "Today's business summary",
    salesToday: "Sales today",
    revenueToday: "Revenue today",
    products: "Products",
    lowStock: "Low stock",
    quickActions: "Quick actions",
    goCashier: "Open cashier",
    goProducts: "Manage products",
    goSales: "View sales",
    recentSales: "Recent sales",
    bestSellers: "Best sellers (30 days)",
    sold: "sold",
    noSales: "No transactions yet today",
    receipt: "Receipt",
    date: "Date",
    cashier: "Cashier",
    total: "Total",
    status: "Status",
    view: "View",
  },
  kasir: {
    title: "Cashier",
    subtitle: "Hello {name}! Select products to start a transaction.",
    cart: "Cart",
    emptyCart: "Cart is empty",
    checkout: "Checkout",
    subtotal: "Subtotal",
    tax: "Tax",
    total: "Total",
    quantity: "Qty",
    remove: "Remove",
    sessionRequired: "Cash session is not open — transactions cannot be processed.",
    openSession: "Open cash session",
    searchProduct: "Search product by name or SKU…",
    add: "Add",
    success: "Transaction saved",
    receiptNo: "Receipt",
    printReceipt: "Print receipt",
    newTransaction: "New transaction",
    scanHint: "Tap a product to add it to the cart",
  },
  products: {
    title: "Products",
    subtitle: "Manage your product catalog",
    name: "Name",
    sku: "SKU",
    category: "Category",
    price: "Price",
    stock: "Stock",
    status: "Status",
    addProduct: "Add product",
    editProduct: "Edit product",
    active: "Active",
    inactive: "Inactive",
    archive: "Archive",
    low: "low",
    empty: "No products yet",
    search: "Search products…",
    save: "Save product",
    namePh: "Product name",
    skuPh: "Unique code (SKU)",
    categoryPh: "Category",
    pricePh: "Price (Rp)",
    stockPh: "Stock",
    quantity: "Qty",
    createUser: "Create user",
  },
  sales: {
    title: "Sales",
    subtitle: "Transaction history",
    receipt: "Receipt",
    detail: "Sale detail",
    payment: "Payment",
    paymentMethod: "Method",
    cash: "Cash",
    discount: "Discount",
    paid: "Paid",
    change: "Change",
    date: "Date",
    cashier: "Cashier",
    empty: "No transactions found",
    search: "Search receipt or cashier…",
    view: "View",
    print: "Print",
  },
  cash: {
    title: "Cash & Sessions",
    subtitle: "Manage the cash drawer: open/close sessions, record movements, print X/Z reports.",
    openSession: "Open cash session",
    openingFloat: "Drawer opening balance (Rp)",
    register: "Register",
    cashier: "Cashier",
    movementIn: "Cash in",
    movementOut: "Cash out",
    transactions: "transactions",
    closeSession: "Close session (Z)",
    xReport: "X-Report",
    zReport: "Z-Report",
    history: "Session history",
    session: "Session",
    currentCash: "Cash that should be in the drawer now",
    sessionClosed: "Session closed",
    openedBy: "Opened {name}",
    status: "Status",
    total: "Total sales",
    variance: "Variance",
    printX: "Print X",
    printZ: "Print Z",
    addCashIn: "Cash in",
    addCashOut: "Cash out",
    amount: "Amount (Rp)",
    note: "Note",
    save: "Save",
    noHistory: "No session history yet",
    expectedCash: "Expected cash",
    countedCash: "Counted cash",
    closingNote: "Closing note",
    reconcile: "Reconcile",
    sessionActive: "Active",
    openLink: "Open cash session",
    selectRegister: "Select register…",
    countedPhysical: "Counted physical cash (Rp)",
    closingNotePh: "Optional",
  },
  users: {
    title: "Users",
    subtitle: "Manage staff accounts",
    name: "Name",
    username: "Username",
    role: "Role",
    addUser: "Add user",
    admin: "Admin",
    cashier: "Cashier",
    empty: "No users yet",
    active: "Active",
    inactive: "Inactive",
    createUser: "Create user",
    editUser: "Edit user",
    delete: "Delete user",
    deleteConfirm: "Delete this user?",
    activate: "Activate",
    deactivate: "Deactivate",
    passwordPh: "Leave blank to keep current password",
  },
  session: {
    banner: "Cash session is not open — transactions cannot be processed.",
    open: "Open cash session",
  },
  errors: {
    generic: "Something went wrong. Please try again.",
    unauthorized: "Please sign in first",
    notFound: "Not found",
  },
} as const;

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

export type Messages = Widen<typeof en>;

const id: Messages = {
  common: {
    save: "Simpan",
    cancel: "Batal",
    add: "Tambah",
    edit: "Ubah",
    delete: "Hapus",
    print: "Cetak",
    search: "Cari",
    close: "Tutup",
    confirm: "Konfirmasi",
    back: "Kembali",
    loading: "Memuat…",
    actions: "Aksi",
    none: "Tidak ada",
    all: "Semua",
    yes: "Ya",
    no: "Tidak",
  },
  nav: {
    dashboard: "Dasbor",
    cashier: "Kasir",
    cash: "Kas",
    products: "Produk",
    sales: "Penjualan",
    users: "Pengguna",
    settings: "Pengaturan",
  },
  app: {
    brand: "Qazir POS",
    tagline: "Kasir Retail",
    logout: "Keluar",
    openMenu: "Buka menu",
    role: "Peran",
  },
  login: {
    title: "Masuk ke akun Anda",
    subtitle: "Qazir POS — aplikasi kasir retail",
    username: "Nama pengguna",
    password: "Kata sandi",
    submit: "Masuk",
    error: "Nama pengguna atau kata sandi salah",
    demoTitle: "Akun demo",
    demoAdmin: "Admin",
    demoCashier: "Kasir",
  },
  settings: {
    title: "Pengaturan",
    subtitle: "Preferensi aplikasi",
    language: "Bahasa",
    languageDesc: "Pilih bahasa tampilan yang digunakan di seluruh aplikasi.",
    selectLanguage: "Pilih bahasa",
    currency: "Mata Uang",
    currencyDesc: "Pilih mata uang yang digunakan untuk menampilkan semua nominal.",
    selectCurrency: "Pilih mata uang",
    saved: "Bahasa diperbarui",
  },
  dashboard: {
    title: "Dasbor",
    subtitle: "Ringkasan bisnis hari ini",
    salesToday: "Penjualan hari ini",
    revenueToday: "Pendapatan hari ini",
    products: "Produk",
    lowStock: "Stok menipis",
    quickActions: "Aksi cepat",
    goCashier: "Buka kasir",
    goProducts: "Kelola produk",
    goSales: "Lihat penjualan",
    recentSales: "Penjualan terbaru",
    bestSellers: "Produk Terlaris (30 hari)",
    sold: "terjual",
    noSales: "Belum ada transaksi hari ini",
    receipt: "Struk",
    date: "Tanggal",
    cashier: "Kasir",
    total: "Total",
    status: "Status",
    view: "Lihat",
  },
  kasir: {
    title: "Kasir",
    subtitle: "Halo {name}! Pilih produk untuk memulai transaksi.",
    cart: "Keranjang",
    emptyCart: "Keranjang kosong",
    checkout: "Bayar",
    subtotal: "Subtotal",
    tax: "Pajak",
    total: "Total",
    quantity: "Jml",
    remove: "Hapus",
    sessionRequired: "Sesi kas belum dibuka — transaksi tidak dapat diproses.",
    openSession: "Buka sesi kas",
    searchProduct: "Cari produk berdasarkan nama atau SKU…",
    add: "Tambah",
    success: "Transaksi tersimpan",
    receiptNo: "Struk",
    printReceipt: "Cetak struk",
    newTransaction: "Transaksi baru",
    scanHint: "Ketuk produk untuk menambahkannya ke keranjang",
  },
  products: {
    title: "Produk",
    subtitle: "Kelola katalog produk",
    name: "Nama",
    sku: "SKU",
    category: "Kategori",
    price: "Harga",
    stock: "Stok",
    status: "Status",
    addProduct: "Tambah produk",
    editProduct: "Ubah produk",
    active: "Aktif",
    inactive: "Nonaktif",
    archive: "Arsipkan",
    low: "menipis",
    empty: "Belum ada produk",
    search: "Cari produk…",
    save: "Simpan produk",
    namePh: "Nama produk",
    skuPh: "Kode unik (SKU)",
    categoryPh: "Kategori",
    pricePh: "Harga (Rp)",
    stockPh: "Stok",
    quantity: "Jml",
    createUser: "Buat pengguna",
  },
  sales: {
    title: "Penjualan",
    subtitle: "Riwayat transaksi",
    receipt: "Struk",
    detail: "Detail penjualan",
    payment: "Pembayaran",
    paymentMethod: "Metode",
    cash: "Tunai",
    discount: "Diskon",
    paid: "Bayar",
    change: "Kembalian",
    date: "Tanggal",
    cashier: "Kasir",
    empty: "Tidak ada transaksi",
    search: "Cari struk atau kasir…",
    view: "Lihat",
    print: "Cetak",
  },
  cash: {
    title: "Kas & Sesi",
    subtitle: "Kelola laci kas: buka/tutup sesi, catat uang masuk-keluar, cetak X/Z-report.",
    openSession: "Buka Sesi Kas",
    openingFloat: "Saldo Awal Laci (Rp)",
    register: "Register",
    cashier: "Kasir",
    movementIn: "Uang Masuk",
    movementOut: "Uang Keluar",
    transactions: "transaksi",
    closeSession: "Tutup Sesi (Z)",
    xReport: "X-Report",
    zReport: "Z-Report",
    history: "Riwayat Sesi",
    session: "Sesi",
    currentCash: "Kas harus ada di laci saat ini",
    sessionClosed: "Ditutup",
    openedBy: "Dibuka {name}",
    status: "Status",
    total: "Total Penjualan",
    variance: "Selisih",
    printX: "Cetak X",
    printZ: "Cetak Z",
    addCashIn: "Uang Masuk",
    addCashOut: "Uang Keluar",
    amount: "Nominal (Rp)",
    note: "Keterangan",
    save: "Simpan",
    noHistory: "Belum ada riwayat sesi",
    expectedCash: "Kas Harus Ada",
    countedCash: "Uang Dihitung",
    closingNote: "Catatan Penutupan",
    reconcile: "Rekonsiliasi",
    sessionActive: "Aktif",
    openLink: "Buka Sesi Kas",
    selectRegister: "Pilih register…",
    countedPhysical: "Uang Dihitung Fisik (Rp)",
    closingNotePh: "Opsional",
  },
  users: {
    title: "Pengguna",
    subtitle: "Kelola akun staf",
    name: "Nama",
    username: "Nama pengguna",
    role: "Peran",
    addUser: "Tambah pengguna",
    admin: "Admin",
    cashier: "Kasir",
    empty: "Belum ada pengguna",
    active: "Aktif",
    inactive: "Nonaktif",
    createUser: "Buat pengguna",
    editUser: "Ubah pengguna",
    delete: "Hapus pengguna",
    deleteConfirm: "Hapus pengguna ini?",
    activate: "Aktifkan",
    deactivate: "Nonaktifkan",
    passwordPh: "Kosongkan untuk mempertahankan kata sandi saat ini",
  },
  session: {
    banner: "Sesi kas belum dibuka — transaksi tidak dapat diproses.",
    open: "Buka Sesi Kas",
  },
  errors: {
    generic: "Terjadi kesalahan. Silakan coba lagi.",
    unauthorized: "Silakan masuk terlebih dahulu",
    notFound: "Tidak ditemukan",
  },
};

export const MESSAGES: Record<Locale, Messages> = { en, id };

type Vars = Record<string, string | number>;

function resolve(messages: Messages, key: string): string | undefined {
  let node: unknown = messages;
  for (const part of key.split(".")) {
    if (node && typeof node === "object" && part in (node as Record<string, unknown>)) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof node === "string" ? node : undefined;
}

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    name in vars ? String(vars[name]) : `{${name}}`
  );
}

/**
 * Terjemahkan kunci untuk locale tertentu.
 * Fallback: locale saat ini → DEFAULT_LOCALE → kunci itu sendiri.
 */
export function translate(
  locale: Locale,
  key: string,
  vars?: Vars
): string {
  const value =
    resolve(MESSAGES[locale], key) ??
    resolve(MESSAGES[DEFAULT_LOCALE], key) ??
    key;
  return interpolate(value, vars);
}
