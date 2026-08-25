"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useQueryClient } from "@tanstack/react-query";
import {
  useArchiveProduct,
  useCreateProduct,
  useProducts,
  useUpdateProduct,
  type Product,
} from "@/features/products/hooks";
import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/card";
import { Button, Input, Label } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { formatRupiah } from "@/lib/format";

interface FormState {
  id: number | null;
  sku: string;
  name: string;
  category: string;
  price: string;
  stock: string;
}

const EMPTY_FORM: FormState = { id: null, sku: "", name: "", category: "", price: "", stock: "" };

export default function ProdukPage() {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const products = useProducts({ search, pageSize: 100, includeInactive: true });
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const archiveProduct = useArchiveProduct();
  const queryClient = useQueryClient();

  const isEditing = form !== null && form.id !== null;

  function openCreate() {
    setFormError(null);
    setForm({ ...EMPTY_FORM });
  }

  function openEdit(p: Product) {
    setFormError(null);
    setForm({
      id: p.id,
      sku: p.sku,
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.stock),
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const payload = {
      sku: form.sku,
      name: form.name,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    const mutation = isEditing
      ? updateProduct.mutateAsync({ id: form.id!, input: payload })
      : createProduct.mutateAsync(payload);

    mutation.then(
      () => {
        setForm(null);
        void queryClient.invalidateQueries({ queryKey: ["products"] });
      },
      (err: Error) => setFormError(err.message)
    );
  }

  const columns = useMemo<ColumnDef<Product, unknown>[]>(
    () => [
      { accessorKey: "sku", header: "SKU" },
      {
        accessorKey: "name",
        header: "Nama",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-gray-900">{row.original.name}</p>
            {row.original.category && (
              <p className="text-xs text-gray-400">{row.original.category}</p>
            )}
          </div>
        ),
      },
      {
        accessorKey: "price",
        header: "Harga",
        cell: ({ getValue }) => formatRupiah(Number(getValue())),
      },
      {
        accessorKey: "stock",
        header: "Stok",
        cell: ({ getValue }) => {
          const stock = Number(getValue());
          return (
            <Badge variant={stock <= 5 ? "warning" : "success"}>
              {stock <= 5 ? `${stock} — menipis` : stock}
            </Badge>
          );
        },
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ getValue }) =>
          getValue() ? <Badge variant="info">Aktif</Badge> : <Badge>Arsip</Badge>,
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex gap-1.5">
            <Button variant="secondary" className="px-2.5 py-1 text-xs" onClick={() => openEdit(row.original)}>
              Edit
            </Button>
            {row.original.isActive && (
              <Button variant="danger" className="px-2.5 py-1 text-xs" onClick={() => setDeleting(row.original)}>
                Arsipkan
              </Button>
            )}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produk</h1>
          <p className="text-sm text-gray-500">
            Kelola katalog produk toko ({products.data?.meta.total ?? 0} produk)
          </p>
        </div>
        <Button onClick={openCreate}>+ Tambah Produk</Button>
      </div>

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Cari nama atau SKU…"
        inputMode="search"
        className="w-full sm:max-w-sm"
      />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <DataTable
          columns={columns}
          data={products.data?.data ?? []}
          isLoading={products.isLoading}
          emptyMessage="Belum ada produk. Tambahkan produk pertama Anda."
        />
      </div>

      {/* Dialog tambah/edit */}
      <Modal
        open={form !== null}
        onClose={() => setForm(null)}
        title={isEditing ? "Edit Produk" : "Tambah Produk"}
      >
        {form && (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="SKU-001"
                required
              />
            </div>
            <div>
              <Label htmlFor="name">Nama Produk</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="category">Kategori</Label>
              <Input
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Minuman, Makanan, dll."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="price">Harga (Rp)</Label>
                <Input
                  id="price"
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="stock">Stok</Label>
                <Input
                  id="stock"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                />
              </div>
            </div>

            {formError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setForm(null)}>
                Batal
              </Button>
              <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending}>
                Simpan
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Konfirmasi arsip */}
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Arsipkan Produk"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              disabled={archiveProduct.isPending}
              onClick={() => {
                if (!deleting) return;
                archiveProduct.mutate(deleting.id, {
                  onSuccess: () => setDeleting(null),
                });
              }}
            >
              Arsipkan
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600">
          Produk <strong>{deleting?.name}</strong> akan disembunyikan dari kasir dan daftar aktif.
          Riwayat transaksi tetap tersimpan.
        </p>
      </Modal>
    </div>
  );
}
