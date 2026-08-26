"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useSaleDetail,
  useSales,
  type Sale,
} from "@/features/sales/hooks";
import { usePrintReceipt } from "@/features/sales/use-print-receipt";
import { Receipt } from "@/components/receipt/receipt";
import { DataTable } from "@/components/data-table/data-table";
import { Badge, Spinner } from "@/components/ui/card";
import { Button, Input } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { formatDateTime } from "@/lib/format";
import { useTranslation } from "@/features/settings/language-provider";
import { useCurrencyFormat } from "@/features/settings/currency-provider";

export default function PenjualanPage() {
  const { format } = useCurrencyFormat();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const sales = useSales({ search, pageSize: 15 });
  const detail = useSaleDetail(selectedId);
  const { printSale, printReceipt } = usePrintReceipt();
  const { t } = useTranslation();

  const columns = useMemo<ColumnDef<Sale, unknown>[]>(
    () => [
      { accessorKey: "receiptNo", header: t("sales.receipt") },
      {
        accessorKey: "createdAt",
        header: t("sales.date"),
        cell: ({ getValue }) => (
          <span className="text-gray-500">{formatDateTime(String(getValue()))}</span>
        ),
      },
      { accessorKey: "cashierName", header: t("sales.cashier") },
      {
        accessorKey: "paymentMethod",
        header: t("sales.paymentMethod"),
        cell: () => <Badge variant="info">{t("sales.cash")}</Badge>,
      },
      {
        accessorKey: "total",
        header: t("dashboard.total"),
        cell: ({ getValue }) => (
          <span className="font-semibold">{format(Number(getValue()))}</span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedId(row.original.id);
            }}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
          >
            {t("sales.view")}
          </button>
        ),
      },
    ],
    [t, format]
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("sales.title")}</h1>
        <p className="text-sm text-gray-500">
          {t("sales.subtitle")} ({sales.data?.meta.total ?? 0})
        </p>
      </div>

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t("sales.search")}
        inputMode="search"
        className="w-full sm:max-w-sm"
      />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <DataTable
          columns={columns}
          data={sales.data?.data ?? []}
          isLoading={sales.isLoading}
          emptyMessage={t("sales.empty")}
        />
      </div>

      <Modal
        open={selectedId !== null}
        onClose={() => setSelectedId(null)}
        title={t("sales.detail")}
        footer={
          detail.data && (
            <Button variant="primary" onClick={() => printReceipt(detail.data)}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              {t("sales.print")}
            </Button>
          )
        }
      >
        {detail.isLoading || !detail.data ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <p className="text-gray-500">{t("sales.receipt")}</p>
              <p className="font-mono font-medium">{detail.data.receiptNo}</p>
              <p className="text-gray-500">{t("sales.date")}</p>
              <p>{formatDateTime(detail.data.createdAt)}</p>
              <p className="text-gray-500">{t("sales.cashier")}</p>
              <p>{detail.data.cashierName}</p>
              <p className="text-gray-500">{t("sales.paymentMethod")}</p>
              <p>{t("sales.cash")}</p>
              {detail.data.note && (
                <>
                  <p className="text-gray-500">{t("cash.note")}</p>
                  <p>{detail.data.note}</p>
                </>
              )}
            </div>

            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 text-xs uppercase text-gray-400">
                <tr>
                  <th className="py-2 font-semibold">{t("products.name")}</th>
                  <th className="py-2 font-semibold">{t("kasir.quantity")}</th>
                  <th className="py-2 text-right font-semibold">{t("kasir.subtotal")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(detail.data.items ?? []).map((item, i) => (
                  <tr key={i}>
                    <td className="py-2">{item.productName}</td>
                    <td className="py-2 text-gray-500">
                      {item.quantity} × {format(item.price)}
                    </td>
                    <td className="py-2 text-right">{format(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="space-y-1 rounded-lg bg-gray-50 px-4 py-3 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>{t("kasir.subtotal")}</span>
                <span>{format(detail.data.subtotal)}</span>
              </div>
              {detail.data.discount > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>{t("sales.discount")}</span>
                  <span>−{format(detail.data.discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-1 text-base font-bold text-gray-900">
                <span>{t("kasir.total")}</span>
                <span>{format(detail.data.total)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>{t("sales.paid")}</span>
                <span>{format(detail.data.amountPaid)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>{t("sales.change")}</span>
                <span>{format(detail.data.changeDue)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Area struk — hanya tampil saat dicetak */}
      {printSale && (
        <div className="receipt-print">
          <Receipt sale={printSale} />
        </div>
      )}
    </div>
  );
}
