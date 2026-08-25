# Qazir POS

Aplikasi kasir (POS) modern untuk retail kecil menengah. Dibangun dengan Next.js App Router,
TanStack Query + TanStack Table di sisi frontend, serta backend modular berbasis service/repository
dengan SQLite (better-sqlite3) dan unit test Vitest.

## Fitur

- **Autentikasi** — login berbasis JWT (cookie httpOnly) dengan peran `admin` dan `kasir`,
  proteksi halaman via middleware.
- **Kasir (POS)** — pencarian produk, keranjang, diskon, metode bayar (tunai/QRIS/kartu),
  hitung kembalian otomatis, struk digital.
- **Manajemen Produk** — CRUD produk (SKU, kategori, harga, stok), arsip soft-delete,
  tabel interaktif (sort + paginasi) dengan TanStack Table.
- **Riwayat Penjualan** — daftar transaksi terpaginasi + detail item per struk.
- **Manajemen Pengguna** — khusus admin: tambah/edit/hapus akun, aktif/nonaktif.
- **Dashboard** — ringkasan pendapatan harian, jumlah transaksi, stok menipis, produk terlaris.
- Pajak dapat dikonfigurasi melalui tabel `settings`.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Akun bawaan:

| Username | Password  | Peran  |
| -------- | --------- | ------ |
| admin    | admin123  | Admin  |
| kasir    | kasir123  | Kasir  |

> Segera ubah password default setelah instalasi.

## Konfigurasi (opsional)

| Variabel        | Default            | Keterangan                          |
| --------------- | ------------------ | ----------------------------------- |
| `DATABASE_PATH` | `./pos.db`         | Lokasi file SQLite                  |
| `AUTH_SECRET`   | (dev fallback)     | Kunci signing JWT — wajib di produksi |
| `ADMIN_PASSWORD`| `admin123`         | Password awal admin saat seed       |

## Struktur Proyek

```
src/
├── app/                  # Halaman & API routes (App Router)
│   ├── api/              # REST endpoints
│   ├── login/
│   └── (app)/            # Halaman terproteksi (dashboard, kasir, produk, …)
├── components/           # Komponen UI generik (DataTable, Modal, form, dll.)
├── features/             # Fitur frontend: hooks TanStack Query per domain
├── lib/                  # Utilitas klien (api-client, format)
└── server/               # Backend modular
    ├── config/ db/ lib/  # Infrastruktur (koneksi DB, migrasi, sesi, helper HTTP)
    ├── modules/          # Domain: auth, users, products, sales, settings, reports
    │   └── *.repository.ts / *.service.ts / *.schema.ts
    └── container.ts      # Dependency injection antar modul
tests/                    # Unit test backend (Vitest)
```

## Skrip

| Perintah           | Fungsi                       |
| ------------------ | ---------------------------- |
| `npm run dev`      | Jalankan server pengembangan |
| `npm run build`    | Build produksi               |
| `npm run lint`     | ESLint                       |
| `npm run typecheck`| TypeScript                   |
| `npm test`         | Unit test backend (Vitest)   |
