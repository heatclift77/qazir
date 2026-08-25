import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from "@/lib/api-client";

export interface Product {
  id: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  isActive: boolean;
}

export interface ProductListResponse {
  data: Product[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface ProductInput {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

const productKeys = {
  all: ["products"] as const,
  list: (params: Record<string, unknown>) => ["products", "list", params] as const,
};

interface ListParams {
  search?: string;
  page?: number;
  pageSize?: number;
  includeInactive?: boolean;
}

export function useProducts(params: ListParams = {}) {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set("search", params.search);
  if (params.page) searchParams.set("page", String(params.page));
  if (params.pageSize) searchParams.set("pageSize", String(params.pageSize));
  if (params.includeInactive) searchParams.set("includeInactive", "true");

  return useQuery({
    queryKey: productKeys.list(params as Record<string, unknown>),
    queryFn: () => apiGet<ProductListResponse>(`/api/products?${searchParams.toString()}`),
    placeholderData: keepPreviousData,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) => apiPost<Product>("/api/products", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<ProductInput> }) =>
      apiPatch<Product>(`/api/products/${id}`, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useArchiveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiDelete(`/api/products/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}
