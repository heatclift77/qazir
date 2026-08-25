import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api-client";

export interface Sale {
  id: number;
  receiptNo: string;
  subtotal: number;
  taxAmount: number;
  discount: number;
  total: number;
  paymentMethod: string;
  amountPaid: number;
  changeDue: number;
  cashierName: string;
  note: string;
  createdAt: string | null;
  items?: SaleItem[];
}

export interface SaleItem {
  productId: number | null;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface SaleListResponse {
  data: Sale[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface CheckoutPayload {
  items: Array<{ productId: number; quantity: number }>;
  paymentMethod: "cash" | "qris" | "card";
  discount?: number;
  amountPaid?: number;
  note?: string;
}

const saleKeys = {
  all: ["sales"] as const,
  list: (params: Record<string, unknown>) => ["sales", "list", params] as const,
  detail: (id: number) => ["sales", "detail", id] as const,
};

export function useSales(params: { search?: string; page?: number; pageSize?: number } = {}) {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set("search", params.search);
  if (params.page) searchParams.set("page", String(params.page));
  if (params.pageSize) searchParams.set("pageSize", String(params.pageSize));

  return useQuery({
    queryKey: saleKeys.list(params),
    queryFn: () => apiGet<SaleListResponse>(`/api/sales?${searchParams.toString()}`),
    placeholderData: keepPreviousData,
  });
}

export function useSaleDetail(id: number | null) {
  return useQuery({
    queryKey: saleKeys.detail(id ?? 0),
    queryFn: () => apiGet<Sale>(`/api/sales/${id}`),
    enabled: id !== null,
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CheckoutPayload) =>
      apiPost<Sale>("/api/sales", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: saleKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}
