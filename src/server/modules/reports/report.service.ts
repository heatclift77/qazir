import type { Db } from "@/server/db/connection";
import type { ProductRepository } from "@/server/modules/products/product.repository";
import type { SaleRepository } from "@/server/modules/sales/sale.repository";

export interface ReportSummary {
  todayRevenue: number;
  todayTransactions: number;
  lowStockCount: number;
  activeProductCount: number;
  topProducts: Array<{ productName: string; totalQty: number; totalSales: number }>;
}

export interface ReportService {
  summary(): ReportSummary;
}

interface TopProductRow {
  product_name: string;
  totalQty: number;
  totalSales: number;
}

export function createReportService(
  sales: SaleRepository,
  products: ProductRepository,
  db: Db
): ReportService {
  return {
    summary(): ReportSummary {
      const today = sales.sumToday();

      const topRows = db
        .prepare(
          `SELECT si.product_name,
                  SUM(si.quantity) AS totalQty,
                  SUM(si.subtotal) AS totalSales
           FROM sale_items si
           JOIN sales s ON s.id = si.sale_id
           WHERE s.created_at >= datetime('now', '-30 days')
           GROUP BY si.product_name
           ORDER BY totalQty DESC
           LIMIT 5`
        )
        .all() as unknown as TopProductRow[];

      return {
        todayRevenue: today.revenue,
        todayTransactions: today.transactions,
        lowStockCount: products.countLowStock(5),
        activeProductCount: products.countActive(),
        topProducts: topRows.map((r) => ({
          productName: r.product_name,
          totalQty: r.totalQty,
          totalSales: r.totalSales,
        })),
      };
    },
  };
}
