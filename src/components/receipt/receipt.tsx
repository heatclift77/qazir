"use client";

import type { Sale } from "@/features/sales/hooks";
import { formatDateTime, formatRupiah } from "@/lib/format";

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Tunai",
  qris: "QRIS",
  card: "Kartu",
};

export function Receipt({ sale }: { sale: Sale }) {
  return (
    <div className="mx-auto w-full max-w-72 bg-white p-4 font-mono text-xs text-black">
      <div className="text-center">
        <p className="text-base font-bold tracking-wide">QAZIR POS</p>
        <p className="mt-0.5">Terima kasih telah berbelanja</p>
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="space-y-0.5">
        <div className="flex justify-between gap-2">
          <span>No. Struk</span>
          <span className="text-right">{sale.receiptNo}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Tanggal</span>
          <span className="text-right">{formatDateTime(sale.createdAt)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Kasir</span>
          <span className="text-right">{sale.cashierName}</span>
        </div>
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <table className="w-full">
        <thead>
          <tr className="text-left">
            <th>Item</th>
            <th className="text-center">Qty</th>
            <th className="text-right">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {(sale.items ?? []).map((item, i) => (
            <tr key={i} className="align-top">
              <td className="py-1 pr-1">
                {item.productName}
                <br />
                <span className="whitespace-nowrap">
                  {formatRupiah(item.price)}/pcs
                </span>
              </td>
              <td className="py-1 text-center">{item.quantity}</td>
              <td className="py-1 text-right whitespace-nowrap">
                {formatRupiah(item.subtotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="space-y-0.5">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatRupiah(sale.subtotal)}</span>
        </div>
        {sale.discount > 0 && (
          <div className="flex justify-between">
            <span>Diskon</span>
            <span>-{formatRupiah(sale.discount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Pajak</span>
          <span>{formatRupiah(sale.taxAmount)}</span>
        </div>
        <div className="mt-1 flex justify-between border-t border-black pt-1 text-sm font-bold">
          <span>TOTAL</span>
          <span>{formatRupiah(sale.total)}</span>
        </div>
        <div className="flex justify-between">
          <span>Bayar ({PAYMENT_LABELS[sale.paymentMethod] ?? sale.paymentMethod})</span>
          <span>{formatRupiah(sale.amountPaid)}</span>
        </div>
        {sale.changeDue > 0 && (
          <div className="flex justify-between">
            <span>Kembali</span>
            <span>{formatRupiah(sale.changeDue)}</span>
          </div>
        )}
      </div>

      {sale.note && (
        <>
          <div className="my-2 border-t border-dashed border-black" />
          <p>Catatan: {sale.note}</p>
        </>
      )}

      <div className="my-2 border-t border-dashed border-black" />
      <p className="text-center">*** Terima kasih ***</p>
    </div>
  );
}
