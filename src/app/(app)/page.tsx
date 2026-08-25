"use client";

import Link from "next/link";
import { useReportSummary } from "@/features/reports/hooks";
import { useSales } from "@/features/sales/hooks";
import { Card, CardContent, CardHeader, Badge, Spinner } from "@/components/ui/card";
import { formatRupiah, formatDateTime } from "@/lib/format";

export default function DashboardPage() {
  const summary = useReportSummary();
  const recentSales = useSales({ pageSize: 5 });

  if (summary.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const s = summary.data;

  const cards = [
    { label: "Pendapatan Hari Ini", value: formatRupiah(s?.todayRevenue ?? 0) },
    { label: "Transaksi Hari Ini", value: String(s?.todayTransactions ?? 0) },
    { label: "Produk Aktif", value: String(s?.activeProductCount ?? 0) },
    {
      label: "Stok Menipis (≤5)",
      value: String(s?.lowStockCount ?? 0),
      href: "/produk",
      alert: (s?.lowStockCount ?? 0) > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Ringkasan performa toko Anda</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} className={card.alert ? "border-amber-300" : ""}>
            <CardContent>
              <p className="text-sm text-gray-500">{card.label}</p>
              {card.href ? (
                <Link
                  href={card.href}
                  className={`mt-1 block text-2xl font-bold ${
                    card.alert ? "text-amber-600" : "text-gray-900"
                  } hover:underline`}
                >
                  {card.value}
                </Link>
              ) : (
                <p className={`mt-1 text-2xl font-bold ${card.alert ? "text-amber-600" : "text-gray-900"}`}>
                  {card.value}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Transaksi Terbaru"
            action={
              <Link href="/penjualan" className="text-sm font-medium text-blue-600 hover:underline">
                Lihat semua →
              </Link>
            }
          />
          <CardContent className="p-0">
            {recentSales.isLoading ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : recentSales.data && recentSales.data.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="border-b border-gray-100 text-xs uppercase text-gray-400">
                    <tr>
                      <th className="px-5 py-2.5 font-semibold">No. Struk</th>
                      <th className="px-5 py-2.5 font-semibold">Waktu</th>
                      <th className="px-5 py-2.5 font-semibold">Kasir</th>
                      <th className="px-5 py-2.5 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {recentSales.data.data.map((sale) => (
                      <tr key={sale.id}>
                        <td className="px-5 py-3 font-medium text-gray-900">{sale.receiptNo}</td>
                        <td className="whitespace-nowrap px-5 py-3 text-gray-500">
                          {formatDateTime(sale.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-gray-500">{sale.cashierName}</td>
                        <td className="px-5 py-3 text-right font-semibold">
                          {formatRupiah(sale.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-5 py-10 text-center text-sm text-gray-400">
                Belum ada transaksi hari ini
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Produk Terlaris (30 hari)" />
          <CardContent className="space-y-3">
            {s && s.topProducts.length > 0 ? (
              s.topProducts.map((p, i) => (
                <div key={p.productName} className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                      {i + 1}
                    </span>
                    <span className="truncate text-sm text-gray-800">{p.productName}</span>
                  </div>
                  <Badge variant="info">{p.totalQty} terjual</Badge>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-gray-400">Belum ada data penjualan</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
