"use client";

import { Button, Input, Label, Select } from "@/components/ui/form";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/features/products/hooks";

export interface CartLine {
  product: Product;
  quantity: number;
}

interface CartPanelProps {
  cart: CartLine[];
  subtotal: number;
  taxEstimate: number;
  total: number;
  paymentMethod: "cash" | "qris" | "card";
  error: string | null;
  isPending: boolean;
  checkoutDisabled?: boolean;
  onPaymentMethodChange: (method: "cash" | "qris" | "card") => void;
  onQuantityChange: (product: Product, quantity: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: () => void;
}

export function CartPanel(props: CartPanelProps) {
  const {
    cart,
    subtotal,
    taxEstimate,
    total,
    paymentMethod,
    error,
    isPending,
    checkoutDisabled,
    onPaymentMethodChange,
    onQuantityChange,
    onRemove,
    onCheckout,
  } = props;

  return (
    <div>
      <h2 className="mb-3 text-base font-semibold text-gray-900">Keranjang</h2>

      {cart.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">Keranjang kosong</p>
      ) : (
        <div className="mb-3 max-h-64 space-y-2 overflow-y-auto pr-1">
          {cart.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 p-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">{product.name}</p>
                <p className="text-sm text-gray-500">
                  {formatRupiah(product.price * quantity)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (Number.isNaN(parsed)) return;
                    const next = Math.max(
                      1,
                      Math.min(parsed, product.stock)
                    );
                    onQuantityChange(product, next);
                  }}
                  aria-label={`Jumlah ${product.name}`}
                  className="w-14 px-1 py-1 text-center text-sm"
                />
                <button
                  onClick={() => onRemove(product.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50"
                  aria-label={`Hapus ${product.name}`}
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1 border-t border-gray-100 pt-3 text-right">
        <p className="text-sm text-gray-500">Subtotal: {formatRupiah(subtotal)}</p>
        <p className="text-sm text-gray-500">Pajak: {formatRupiah(taxEstimate)}</p>
        <p className="text-xl font-bold text-gray-900">Total: {formatRupiah(total)}</p>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <Label htmlFor="payment">Metode Bayar</Label>
          <Select
            id="payment"
            value={paymentMethod}
            onChange={(e) => onPaymentMethodChange(e.target.value as "cash" | "qris" | "card")}
          >
            <option value="cash">Tunai</option>
            <option value="qris">QRIS</option>
            <option value="card">Kartu</option>
          </Select>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        {checkoutDisabled && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700">
            Sesi kas belum dibuka. Buka sesi di menu Kas.
          </p>
        )}

        <Button
          variant="success"
          className="w-full py-3 text-base"
          disabled={cart.length === 0 || isPending || checkoutDisabled}
          onClick={onCheckout}
        >
          {isPending ? "Memproses…" : "Bayar & Selesaikan"}
        </Button>
      </div>
    </div>
  );
}
