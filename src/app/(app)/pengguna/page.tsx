"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
  useUsers,
  type ManagedUser,
} from "@/features/users/hooks";
import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/card";
import { Button, Input, Label, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { useTranslation } from "@/features/settings/language-provider";

interface FormState {
  id: number | null;
  username: string;
  name: string;
  role: "admin" | "kasir";
  password: string;
}

const EMPTY_FORM: FormState = { id: null, username: "", name: "", role: "kasir", password: "" };

export default function PenggunaPage() {
  const { t } = useTranslation();
  const users = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ManagedUser | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setFormError(null);

    if (form.id === null) {
      createUser.mutate(
        { username: form.username, name: form.name, role: form.role, password: form.password },
        { onSuccess: () => setForm(null), onError: (err) => setFormError(err.message) }
      );
    } else {
      updateUser.mutate(
        {
          id: form.id,
          input: {
            name: form.name,
            role: form.role,
            ...(form.password ? { password: form.password } : {}),
          },
        },
        { onSuccess: () => setForm(null), onError: (err) => setFormError(err.message) }
      );
    }
  }

  const columns = useMemo<ColumnDef<ManagedUser, unknown>[]>(
    () => [
      { accessorKey: "username", header: t("users.username") },
      { accessorKey: "name", header: t("users.name") },
      {
        accessorKey: "role",
        header: t("users.role"),
        cell: ({ getValue }) =>
          getValue() === "admin" ? <Badge variant="info">{t("users.admin")}</Badge> : <Badge>{t("users.cashier")}</Badge>,
      },
      {
        accessorKey: "isActive",
        header: t("users.status"),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            {row.original.isActive ? (
              <Badge variant="success">{t("users.active")}</Badge>
            ) : (
              <Badge variant="danger">{t("users.inactive")}</Badge>
            )}
            <button
              onClick={() =>
                updateUser.mutate({
                  id: row.original.id,
                  input: { isActive: !row.original.isActive },
                })
              }
              className="text-xs text-blue-600 hover:underline"
            >
              {row.original.isActive ? t("users.deactivate") : t("users.activate")}
            </button>
          </div>
        ),
      },
      {
        id: "actions",
        header: t("common.actions"),
        cell: ({ row }) => (
          <div className="flex gap-1.5">
            <Button
              variant="secondary"
              className="px-2.5 py-1 text-xs"
              onClick={() =>
                setForm({
                  id: row.original.id,
                  username: row.original.username,
                  name: row.original.name,
                  role: row.original.role,
                  password: "",
                })
              }
            >
              {t("common.edit")}
            </Button>
            <Button
              variant="danger"
              className="px-2.5 py-1 text-xs"
              onClick={() => setDeleting(row.original)}
            >
              {t("common.delete")}
            </Button>
          </div>
        ),
      },
    ],
    [updateUser, t]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("users.title")}</h1>
        <p className="text-sm text-gray-500">{t("users.subtitle")}</p>
      </div>
      <Button onClick={() => { setFormError(null); setForm({ ...EMPTY_FORM }); }}>
        + {t("users.addUser")}
      </Button>
    </div>

    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <DataTable
        columns={columns}
        data={users.data ?? []}
        isLoading={users.isLoading}
        emptyMessage={t("users.empty")}
      />
    </div>

    <Modal
      open={form !== null}
      onClose={() => setForm(null)}
      title={form?.id ? t("users.editUser") : t("users.createUser")}
    >
      {form && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="username">{t("users.username")}</Label>
            <Input
              id="username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              disabled={form.id !== null}
              required
            />
          </div>
          <div>
            <Label htmlFor="name">{t("users.name")}</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="role">{t("users.role")}</Label>
            <Select
              id="role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as "admin" | "kasir" })}
            >
              <option value="kasir">{t("users.cashier")}</option>
              <option value="admin">{t("users.admin")}</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="password">
              {t("login.password")}{" "}
              {form.id !== null && (
                <span className="font-normal text-gray-400">({t("users.passwordPh")})</span>
              )}
            </Label>
            <Input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={form.id === null}
              minLength={6}
            />
          </div>

          {formError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setForm(null)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={createUser.isPending || updateUser.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      )}
    </Modal>

    <Modal
      open={deleting !== null}
      onClose={() => setDeleting(null)}
      title={t("users.delete")}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={() => setDeleting(null)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="danger"
            disabled={deleteUser.isPending}
            onClick={() => {
              if (!deleting) return;
              deleteUser.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
            }}
          >
            {t("common.delete")}
          </Button>
        </>
      }
    >
      <p className="text-sm text-gray-600">
        {t("users.deleteConfirm")} <strong>{deleting?.username}</strong>?
      </p>
    </Modal>
    </div>
  );
}
