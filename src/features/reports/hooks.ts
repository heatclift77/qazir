import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";

export interface ReportSummary {
  todayRevenue: number;
  todayTransactions: number;
  lowStockCount: number;
  activeProductCount: number;
  topProducts: Array<{ productName: string; totalQty: number; totalSales: number }>;
}

export function useReportSummary() {
  return useQuery({
    queryKey: ["reports", "summary"],
    queryFn: () => apiGet<ReportSummary>("/api/reports/summary"),
    refetchInterval: 60_000,
  });
}
