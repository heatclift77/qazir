"use client";

import { useEffect, useState } from "react";
import type { Sale } from "./hooks";

export function usePrintReceipt() {
  const [printSale, setPrintSale] = useState<Sale | null>(null);

  useEffect(() => {
    if (!printSale) return;
    // Beri jeda agar DOM struk selesai dirender sebelum dialog cetak muncul.
    const timer = setTimeout(() => window.print(), 150);
    return () => clearTimeout(timer);
  }, [printSale]);

  return {
    printSale,
    printReceipt: setPrintSale,
    closePrintPreview: () => setPrintSale(null),
  };
}
