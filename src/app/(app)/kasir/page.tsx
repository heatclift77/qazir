"use client";

import { useMemo, useState } from "react";
import { useProducts, type Product } from "@/features/products/hooks";
import { useCheckout, type Sale } from "@/features/sales/hooks";
import { usePrintReceipt } from "@/features/sales/use-print-receipt";
import { useMe } from "@/features/auth/hooks";
import { useCurrentSession } from "@/features/cash/hooks";
import { Badge, Card, Spinner } from "@/components/ui/card";
import { Button, Input } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { Receipt } from "@/components/receipt/receipt";
import { formatRupiah } from "@/lib/format";
import { CartPanel, type CartLine } from "./cart-panel";

interface CheckoutResult {
  receiptNo: string;
  total: number;
}

export default function KasirPage() {
  const products = useProducts({ pageSize: 500 });
  const checkout = useCheckout();
  const { data: user } = useMe();
  const cashSession = useCurrentSession();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "qris" | "card">("cash");
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const { printSale, printReceipt } = usePrintReceipt();

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products.data?.data ?? [];
    return (products.data?.data ?? []).filter(
      (p) => p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)
    );
  }, [products.data, search]);

  const subtotal = cart.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  // Estimasi pajak mengikuti tarif server (dihitung ulang & final di backend).
  const taxEstimate = Math.round(subtotal * 0.11);
  const total = subtotal + taxEstimate;
  const cartItemCount = cart.reduce((sum, l) => sum + l.quantity, 0);

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function setQuantity(product: Product, quantity: number) {
    setCart((prev) =>
      prev.map((l) => (l.product.id === product.id ? { ...l, quantity } : l))
    );
  }

  function removeFromCart(productId: number) {
    setCart((prev) => prev.filter((l) => l.product.id !== productId));
  }

  function handleCheckout() {
    checkout.mutate(
      {
        items: cart.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        paymentMethod,
      },
      {
        onSuccess: (sale) => {
          setLastSale(sale);
          setResult({
            receiptNo: sale.receiptNo,
            total: sale.total,
          });
          setCart([]);
          setCartSheetOpen(false);
        },
      }
    );
  }

  const cartPanel = (
    <CartPanel
      cart={cart}
      subtotal={subtotal}
      taxEstimate={taxEstimate}
      total={total}
      paymentMethod={paymentMethod}
      onPaymentMethodChange={setPaymentMethod}
      error={checkout.isError ? checkout.error.message : null}
      isPending={checkout.isPending}
      checkoutDisabled={!cashSession.isLoading && !cashSession.data}
      onQuantityChange={setQuantity}
      onRemove={removeFromCart}
      onCheckout={handleCheckout}
    />
  );

  return (
    <div className="space-y-4 pb-28 xl:pb-0">
      <div>
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Kasir</h1>
        <p className="text-sm text-gray-500">
          Halo{user ? `, ${user.name}` : ""}! Pilih produk untuk memulai transaksi.
        </p>
      </div>

      {/* Banner sesi kas belum dibuka */}
      {cashSession.isSuccess && !cashSession.data && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
          <p className="text-sm font-medium text-amber-800">
            Sesi kas belum dibuka — transaksi tidak dapat diproses.
          </p>
          <a
            href="/kas"
            className="rounded-lg bg-amber-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            Buka Sesi Kas
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Daftar produk */}
        <section className="xl:col-span-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau SKU produk…"
            inputMode="search"
            className="mb-4"
          />

          {products.isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner className="h-8 w-8" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  disabled={p.stock < 1}
                  className="flex min-h-28 flex-col rounded-xl border border-gray-200 bg-white p-3.5 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/50 active:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="block truncate text-base font-semibold text-gray-900">
                    {p.name}
                  </span>
                  <span className="block truncate text-xs text-gray-500">{p.sku}</span>
                  <span className="mt-auto block pt-2 text-base font-bold text-blue-700">
                    {formatRupiah(p.price)}
                  </span>
                  <Badge
                    variant={p.stock <= 5 ? "warning" : "neutral"}
                    className="mt-1.5 self-start"
                  >
                    Stok {p.stock}
                  </Badge>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="col-span-full py-10 text-center text-sm text-gray-500">
                  Produk tidak ditemukan
                </p>
              )}
            </div>
          )}
        </section>

        {/* Keranjang — panel sticky di layar besar */}
        <section className="hidden xl:block">
          <Card className="sticky top-6 px-5 py-4">{cartPanel}</Card>
        </section>
      </div>

      {/* Bottom bar keranjang — hanya mobile/tablet */}
      {cart.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 p-3 backdrop-blur xl:hidden">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div className="min-w-0 pl-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                {cartItemCount} item
              </p>
              <p className="truncate text-lg font-bold text-blue-700">{formatRupiah(total)}</p>
            </div>
            <Button onClick={() => setCartSheetOpen(true)} className="shrink-0 px-6">
              Lihat Keranjang
            </Button>
          </div>
        </div>
      )}

      {/* Sheet keranjang di mobile */}
      <Modal open={cartSheetOpen} onClose={() => setCartSheetOpen(false)} title="Keranjang">
        {cartPanel}
      </Modal>

      {/* Struk sukses */}
      <Modal
        open={result !== null}
        onClose={() => setResult(null)}
        title="Transaksi Berhasil"
        size="sm"
      >
        {result && (
          <div className="space-y-2 text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <p className="font-mono text-sm text-gray-500">{result.receiptNo}</p>
            <p className="text-2xl font-bold text-gray-900">{formatRupiah(result.total)}</p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="mt-4 flex-1"
                disabled={!lastSale}
                onClick={() => lastSale && printReceipt(lastSale)}
              >
                Cetak Struk
              </Button>
              <Button variant="primary" className="mt-4 flex-1" onClick={() => setResult(null)}>
                Transaksi Baru
              </Button>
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
