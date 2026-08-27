# Qazir POS

Aplikasi **Point-of-Sale (POS) Kasir** berbasis web untuk toko retail kecil dan menengah
(UMKM) di Indonesia. Dibangun dengan Next.js 16 (App Router) dan TypeScript.

> Catatan: aplikasi ini adalah versi **display-only currency** — nominal disimpan sebagai bilangan
> bulat dan ditampilkan mengikuti preferensi mata uang (Rupiah / Dolar) **tanpa konversi kurs**.

---

## Fitur Utama

- **Multi-peran** — `admin` dan `kasir` dengan batasan akses.
- **Manajemen Produk** — katalog, kategori, harga, stok, dan *soft-archive* (nonaktifkan tanpa hapus).
- **Kasir** — transaksi cepat, keranjang belanja, diskon per transaksi, pembayaran **tunai**, dan
  cetak struk.
- **Kas (Cash Management)** — register kas, buka/tutup sesi, mutasi uang masuk/keluar, serta
  **Laporan X** (baca-saja, sesi masih buka) dan **Laporan Z** (setelah tutup, lengkap dengan selisih).
- **Penjualan** — riwayat transaksi, detail item, dan cetak ulang struk.
- **Pengaturan** — pilih **Bahasa** (Indonesia / English) dan **Mata Uang** (Rp / $).
- **Dashboard** — ringkasan penjualan hari ini, transaksi, stok rendah, dan produk terlaris.
- **Internasionalisasi (i18n)** — seluruh teks UI dari `src/lib/i18n/locales.ts`.

---

## Tangkapan Layar

### Halaman Kasir
![Tampilan Kasir](src/app/assets/kasir.png)

### Halaman Kas (Sesi & Laporan)
![Tampilan Kas](src/app/assets/kas.png)

---

## Tech Stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Bahasa | TypeScript (strict) |
| Database | better-sqlite3 (file lokal, schema + seed di `src/server/db/migrate.ts`) |
| Auth | JWT (jose, HS256) di cookie httpOnly `pos_session` |
| State / Data | TanStack Query, TanStack Table v8 |
| Validasi | Zod |
| Pengujian | Vitest |
| Styling | CSS utility + komponen UI internal (`src/components/ui`) |

---

## Persyaratan

- **Node.js 24**
- npm

---

## Memulai (Development)

```bash
npm install
npm run dev        # menjalankan next dev --webpack
```

Buka <http://localhost:3000>.

### Akun bawaan (seed)

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Kasir | `kasir` | `kasir123` |

> Login admin diarahkan ke dashboard; kasir ke halaman kasir. Halaman `/pengguna` dan API
> manajemen user hanya untuk `admin`.

---

## Build & Produksi

⚠️ **Penting:** di environment ini, build **wajib** menggunakan flag `--webpack`. Turbopack
gagal karena native binding `@next/swc` tidak valid.

```bash
npm run build --webpack
npm start --webpack
```

---

## Skrip

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Development server (`next dev --webpack`). |
| `npm run build --webpack` | Production build (wajib `--webpack`). |
| `npm start --webpack` | Menjalankan hasil build. |
| `npm run lint` | ESLint (Next config). |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm test` | Vitest (pengujian unit/integrasi). |

---

## Struktur Proyek

Aplikasi menggunakan arsitektur **modular** — setiap fitur dipisah antara logika server
(`src/server/modules/<nama>`) dan antarmuka klien (`src/features/<nama>`).

```
src/
  app/
    (app)/            # halaman terautentikasi: dashboard, kasir, produk, penjualan, kas, pengguna, pengaturan
    api/              # route API (auth, products, sales, cash, reports, settings, users)
    assets/           # logo & screenshot (kasir.png, kas.png)
    providers.tsx     # QueryClient + LanguageProvider + CurrencyProvider
    layout.tsx
  server/
    modules/          # auth, users, products, sales, cash, reports, settings
      <nama>/
        repository.ts # akses DB
        service.ts    # logika bisnis (mengembalikan DTO)
        schema.ts     # skema Zod
    db/               # koneksi + migrate/seed
    lib/http.ts       # requireSession, HttpError, route()
    container.ts      # dependency injection (getContainer)
  features/
    <nama>/           # hooks TanStack Query + provider/select (settings)
  lib/
    i18n/             # registry locale & pesan (en/id)
    currency.ts       # registry mata uang & formatMoney
    format.ts         # formatDateTime (formatRupiah masih ada utk kompatibilitas)
  components/
    ui/               # Button, Input, Select, Card, Modal, Badge, Spinner, dll.
    receipt/          # Receipt & ReportView (cetak .receipt-print)
  proxy.ts            # guard auth (Next 16: middleware berubah nama jadi proxy.ts)
tests/                # Vitest, menggunakan tests/helpers/context.ts (DB in-memory)
```

---

## Peran & Akses

| Halaman / API | admin | kasir |
| --- | --- | --- |
| Dashboard, Kasir, Produk, Penjualan, Kas, Pengaturan | ✅ | ✅ |
| `/pengguna` + API users | ✅ | ❌ |
| Buat register kas | ✅ | ❌ |

Guard dienforced di `src/proxy.ts` (halaman) dan `requireSession(["admin"])` (API).

---

## Model Domain

- **Users** — akun `admin`/`kasir` (`users`).
- **Products** — katalog (`products`), *soft-archive* via `is_active`.
- **Sales** — satu transaksi punya item + satu baris `Payment`. **Setiap penjualan harus
  terikat pada CashSession yang sedang buka** (jika tidak → `409`). Pajak dihapus:
  `total = subtotal − discount`.
- **Cash** — `CashRegister` → `CashSession` (buka/tutup) → `CashMovement` (masuk/keluar).
  Sesi mengikat penjualan untuk rekonsiliasi. Laporan X (read-only) & Z (setelah tutup, ada
  selisih) dibangun oleh `cash.service.buildReport`.
- **Settings** — `language` dan `currency`, disimpan di tabel key/value `settings`.

### Rumus rekonsiliasi kas

```
cashNet        = Σ(payment.amount − payment.change_due)   // hanya metode "cash"
expectedCash   = openingFloat + cashNet + movementIn − movementOut
variance       = countedCash − expectedCash               // hanya bermakna setelah tutup
```

---

## Pengaturan: Bahasa & Mata Uang

Kedua disimpan di tabel `settings` dan dapat diubah dari halaman **Pengaturan** (`/pengaturan`).

- **Bahasa** — `id` (default) / `en`. Registry tunggal di `src/lib/i18n/locales.ts`.
  Menambah bahasa = tambah entri `SUPPORTED_LOCALES` + objek `Messages` (TypeScript memaksa
  semua key lengkap).
- **Mata Uang** — `idr` (default) / `usd`. Registry di `src/lib/currency.ts`. `format(amount)`
  dari `useCurrencyFormat()` memformat mengikuti preferensi (IDR = `Rp 18.000`, USD = `$18,000.00`).
  **Tidak ada konversi kurs** — nominal yang tersimpan cukup diformat ulang.

---

## API (ringkas)

Semua route di `src/app/api/**/route.ts` dibungkus `route()` dan memanggil `getContainer()`.

| Grup | Contoh endpoint | Akses |
| --- | --- | --- |
| Auth | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | publik/login |
| Users | `/api/users` (list/create/update/delete) | admin |
| Products | `/api/products` | sesi |
| Sales | `/api/sales` (checkout, list, detail) | sesi |
| Cash | `/api/cash/registers`, `/api/cash/sessions`, `/api/cash/movements`, `/api/cash/reports` | sesi |
| Reports | `/api/reports/summary` | sesi |
| Settings | `/api/settings/language`, `/api/settings/currency` | sesi |

Service melempar `HttpError(status, message)` dari `src/server/lib/http` — tidak pernah
mengembalikan raw error ke klien.

---

## Pengujian

```bash
npm test
```

Pengujian memakai Vitest dan `tests/helpers/context.ts` (`createTestContext()`) yang menyediakan
service dengan database in-memory, sehingga tidak menyentuh file DB nyata.

---

## Konvensi & Catatan

- **Pajak dihapus** — `total = subtotal − discount`; kolom `sales.tax_amount` tetap ada (selalu 0)
  demi kompatibilitas data lama.
- **Metode pembayaran** saat ini hanya `"cash"` (QRIS/kartu telah dihapus).
- **Mata uang display-only** — tidak ada FX conversion.
- Jangan hardcode `Rp`/`$` atau memanggil `formatRupiah()` di komponen baru; gunakan
  `format()` dari `useCurrencyFormat()`.
- Saat mengubah skema DB, tangani DB yang sudah ada via `ensureColumn` di `migrate.ts`.
- Next 16 mengaktifkan aturan react-hooks ketat (`set-state-in-effect` & tulis ref saat render
  adalah **error**) — gunakan pola "adjust state during render" atau `useState` lazy init.

---

## Logo

Ikon aplikasi tersedia di `src/app/assets/logo/` (16, 32, 48, 64, 128, 256 px).
