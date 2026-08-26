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
import { useTranslation } from "@/features/settings/language-provider";
import { useCurrencyFormat } from "@/features/settings/currency-provider";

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
  const { format } = useCurrencyFormat();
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
  const { t } = useTranslation();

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
      { accessorKey: "sku", header: t("products.sku") },
      {
        accessorKey: "name",
        header: t("products.name"),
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
        header: t("products.price"),
        cell: ({ getValue }) => format(Number(getValue())),
      },
      {
        accessorKey: "stock",
        header: t("products.stock"),
        cell: ({ getValue }) => {
          const stock = Number(getValue());
          return (
            <Badge variant={stock <= 5 ? "warning" : "success"}>
              {stock <= 5 ? `${stock} — ${t("products.low")}` : stock}
            </Badge>
          );
        },
      },
      {
        accessorKey: "isActive",
        header: t("products.status"),
        cell: ({ getValue }) =>
          getValue() ? <Badge variant="info">{t("products.active")}</Badge> : <Badge>{t("products.inactive")}</Badge>,
      },
      {
        id: "actions",
        header: t("common.actions"),
        cell: ({ row }) => (
          <div className="flex gap-1.5">
            <Button variant="secondary" className="px-2.5 py-1 text-xs" onClick={() => openEdit(row.original)}>
              {t("common.edit")}
            </Button>
            {row.original.isActive && (
              <Button variant="danger" className="px-2.5 py-1 text-xs" onClick={() => setDeleting(row.original)}>
                {t("products.archive")}
              </Button>
            )}
          </div>
        ),
      },
    ],
    [t, format]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("products.title")}</h1>
        <p className="text-sm text-gray-500">
          {t("products.subtitle")} ({products.data?.meta.total ?? 0})
        </p>
      </div>
      <Button onClick={openCreate}>+ {t("products.addProduct")}</Button>
    </div>

    <Input
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder={t("products.search")}
      inputMode="search"
      className="w-full sm:max-w-sm"
    />

    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <DataTable
        columns={columns}
        data={products.data?.data ?? []}
        isLoading={products.isLoading}
        emptyMessage={t("products.empty")}
      />
    </div>

    {/* Dialog tambah/edit */}
    <Modal
      open={form !== null}
      onClose={() => setForm(null)}
      title={isEditing ? t("products.editProduct") : t("products.addProduct")}
    >
      {form && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="sku">{t("products.sku")}</Label>
            <Input
              id="sku"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="SKU-001"
              required
            />
          </div>
          <div>
            <Label htmlFor="name">{t("products.name")}</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="category">{t("products.category")}</Label>
            <Input
              id="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder={t("products.categoryPh")}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="price">{t("products.price")}</Label>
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
              <Label htmlFor="stock">{t("products.stock")}</Label>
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
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending}>
              {t("products.save")}
            </Button>
          </div>
        </form>
      )}
    </Modal>

    {/* Konfirmasi arsip */}
    <Modal
      open={deleting !== null}
      onClose={() => setDeleting(null)}
      title={t("products.archive")}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={() => setDeleting(null)}>
            {t("common.cancel")}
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
            {t("products.archive")}
          </Button>
        </>
      }
    >
      <p className="text-sm text-gray-600">
        {t("products.archive")} <strong>{deleting?.name}</strong>.
      </p>
    </Modal>
    </div>
  );
}
