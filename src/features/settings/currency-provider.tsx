"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  DEFAULT_CURRENCY,
  formatMoney,
  type Currency,
} from "@/lib/currency";
import {
  readStoredCurrency,
  useCurrency,
  useSetCurrency,
  writeStoredCurrency,
} from "./hooks";

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  format: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>(() => readStoredCurrency());
  const serverCurrency = useCurrency();
  const setCurrencyMutation = useSetCurrency();
  const queryClient = useQueryClient();

  // Sinkronkan preferensi server ke state saat data pertama tiba (adjust state
  // during render — aman terhadap aturan react-hooks ketat Next 16).
  if (serverCurrency.data?.currency && serverCurrency.data.currency !== currency) {
    setCurrencyState(serverCurrency.data.currency);
  }

  const setCurrency = useCallback(
    (next: Currency) => {
      setCurrencyState(next);
      writeStoredCurrency(next);
      queryClient.setQueryData(["settings", "currency"], { currency: next });
      setCurrencyMutation.mutate(next);
    },
    [setCurrencyMutation, queryClient]
  );

  const format = useCallback(
    (amount: number) => formatMoney(amount, currency),
    [currency]
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({ currency, setCurrency, format }),
    [currency, setCurrency, format]
  );

  return (
    <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
  );
}

export function useCurrencyFormat() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    return {
      currency: DEFAULT_CURRENCY,
      setCurrency: () => {},
      format: (amount: number) => formatMoney(amount, DEFAULT_CURRENCY),
    } satisfies CurrencyContextValue;
  }
  return ctx;
}

export type { Currency };
