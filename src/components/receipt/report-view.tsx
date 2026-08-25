"use client";

import type { SessionReport } from "@/features/cash/hooks";
import { formatDateTime, formatRupiah } from "@/lib/format";

export function ReportView({
  report,
  kind,
}: {
  report: SessionReport;
  kind: "x" | "z";
}) {
  const rows: Array<[string, string, boolean?]> = [
    ["Saldo Awal", formatRupiah(report.openingFloat)],
    ["Penjualan Tunai", formatRupiah(report.cashSales)],
    ["Uang Masuk", formatRupiah(report.movementIn)],
    ["Uang Keluar", `-${formatRupiah(report.movementOut)}`],
  ];

  return (
    <div className="mx-auto w-full max-w-72 bg-white p-4 font-mono text-xs text-black">
      <div className="text-center">
        <p className="text-base font-bold tracking-wide">QAZIR POS</p>
        <p className="mt-0.5 font-bold uppercase">{kind}-Report — Sesi #{report.sessionId}</p>
        {report.status === "open" ? (
          <p className="mt-0.5">Sesi berjalan (belum ditutup)</p>
        ) : (
          <p className="mt-0.5">Sesi ditutup</p>
        )}
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="space-y-0.5">
        <div className="flex justify-between gap-2">
          <span>Register</span>
          <span>{report.registerName}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Kasir</span>
          <span>{report.cashierName}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Dibuka</span>
          <span>{formatDateTime(report.openedAt)}</span>
        </div>
        {report.closedAt && (
          <div className="flex justify-between gap-2">
            <span>Ditutup</span>
            <span>{formatDateTime(report.closedAt)}</span>
          </div>
        )}
      </div>

      <div className="my-2 border-t border-dashed border-black" />
      <p className="font-bold">PENJUALAN</p>
      <div className="mt-1 space-y-0.5">
        <Row label="Transaksi" value={String(report.transactions)} />
        <Row label="Item Terjual" value={String(report.itemsSold)} />
        <Row label="Penjualan Kotor" value={formatRupiah(report.grossSales)} />
        {report.discountTotal > 0 && (
          <Row label="Diskon" value={`-${formatRupiah(report.discountTotal)}`} />
        )}
        <Row label="Pajak" value={formatRupiah(report.taxTotal)} />
        <Row label="Total Bersih" value={formatRupiah(report.netSales)} bold />
        <Row label="— Tunai" value={formatRupiah(report.cashSales)} />
        <Row label="— QRIS" value={formatRupiah(report.qrisSales)} />
        <Row label="— Kartu" value={formatRupiah(report.cardSales)} />
      </div>

      <div className="my-2 border-t border-dashed border-black" />
      <p className="font-bold">REKONSILIASI KAS</p>
      <div className="mt-1 space-y-0.5">
        {rows.map(([label, value]) => (
          <Row key={label} label={label} value={value} />
        ))}
        <Row label="Kas Harus Ada" value={formatRupiah(report.expectedCash)} bold />
        {kind === "z" && report.countedCash !== null && (
          <>
            <Row label="Kas Dihitung Fisik" value={formatRupiah(report.countedCash)} bold />
            <Row
              label="Selisih"
              value={`${(report.variance ?? 0) >= 0 ? "+" : ""}${formatRupiah(report.variance ?? 0)}`}
              bold
            />
          </>
        )}
      </div>

      <div className="my-2 border-t border-dashed border-black" />
      <p className="text-center">*** {kind}-Report Qazir POS ***</p>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "pt-0.5 font-bold" : ""}`}>
      <span>{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}
