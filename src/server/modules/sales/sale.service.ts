import { HttpError } from "@/server/lib/http";
import type {
  Paginated,
  ProductRepository,
} from "@/server/modules/products/product.repository";
import type { SettingService } from "@/server/modules/settings/setting.service";
import {
  createSaleRepository,
  type SaleDto,
  type SaleListFilter,
  type SaleRepository,
} from "./sale.repository";
import type { CheckoutServiceInput } from "./sale.schema";
import type { CashRepository } from "@/server/modules/cash/cash.repository";
import type { Db } from "@/server/db/connection";

export interface SaleService {
  checkout(
    input: CheckoutServiceInput,
    cashier: { id: number; name: string }
  ): Promise<SaleDto>;
  list(filter: SaleListFilter): Promise<Paginated<SaleDto>>;
  getDetail(id: number): Promise<SaleDto>;
}

export interface SaleServiceDeps {
  db: Db;
  products: ProductRepository;
  settings: SettingService;
  cash: CashRepository;
}

export function createSaleService(deps: SaleServiceDeps): SaleService {
  const sales: SaleRepository = createSaleRepository(deps.db);

  return {
    async checkout(input, cashier) {
      // Setiap transaksi wajib terhubung ke sesi kas yang aktif.
      const session = deps.cash.findOpenSessionByUser(cashier.id);
      if (!session) {
        throw new HttpError(
          409,
          "Anda belum membuka sesi kas. Buka sesi terlebih dahulu di menu Kas."
        );
      }

      const productRows = input.items.map((item) => {
        const product = deps.products.findById(item.productId);
        if (!product || product.is_active !== 1) {
          throw new HttpError(404, `Produk dengan id ${item.productId} tidak ditemukan`);
        }
        if (product.stock < item.quantity) {
          throw new HttpError(
            400,
            `Stok ${product.name} tidak mencukupi (sisa ${product.stock})`
          );
        }
        return { ...item, product };
      });

      const grossSubtotal = productRows.reduce(
        (sum, row) => sum + row.product.price * row.quantity,
        0
      );

      // Normalisasi nilai opsional agar aman dipanggil tanpa pra-parsing.
      const paymentMethod = input.paymentMethod ?? "cash";
      const requestedDiscount = input.discount ?? 0;
      const note = input.note ?? "";

      const discount = Math.min(requestedDiscount, grossSubtotal);
      const taxable = grossSubtotal - discount;
      const taxAmount = Math.round(taxable * deps.settings.getTaxRate());
      const total = taxable + taxAmount;

      const amountPaid =
        paymentMethod === "cash" ? (input.amountPaid ?? total) : total;
      if (paymentMethod === "cash" && amountPaid < total) {
        throw new HttpError(400, "Uang yang dibayarkan kurang dari total tagihan");
      }
      const changeDue = amountPaid - total;

      let saleId = 0;
      const runTransaction = deps.db.transaction(() => {
        saleId = sales.insert({
          subtotal: grossSubtotal,
          taxAmount,
          discount,
          total,
          paymentMethod,
          amountPaid,
          changeDue,
          cashierId: cashier.id,
          cashierName: cashier.name,
          note,
          sessionId: session.id,
        });

        const receiptNo = buildReceiptNo(saleId);
        sales.attachReceiptNo(saleId, receiptNo);

        for (const row of productRows) {
          sales.insertItem({
            saleId,
            productId: row.product.id,
            productName: row.product.name,
            quantity: row.quantity,
            price: row.product.price,
            subtotal: row.product.price * row.quantity,
          });
          deps.products.update(row.product.id, {
            stock: row.product.stock - row.quantity,
          });
        }

        // Payment dipisahkan dari sale (satu transaksi = satu pembayaran).
        deps.cash.insertPayment({
          saleId,
          method: paymentMethod,
          amount: amountPaid,
          changeDue,
        });
      });

      try {
        runTransaction();
      } catch (error) {
        if (error instanceof HttpError) throw error;
        console.error("[sale.checkout]", error);
        throw new HttpError(500, "Gagal memproses transaksi");
      }

      return toSaleDto(sales.findById(saleId)!, sales.findItemsBySaleId(saleId));
    },

    async list(filter: SaleListFilter) {
      const result = sales.list(filter);
      return { ...result, data: result.data.map((row) => toSaleDto(row)) };
    },

    async getDetail(id: number) {
      const sale = sales.findById(id);
      if (!sale) throw new HttpError(404, "Transaksi tidak ditemukan");
      return toSaleDto(sale, sales.findItemsBySaleId(id));
    },
  };
}

function buildReceiptNo(saleId: number): string {
  const now = new Date();
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  return `INV-${ymd}-${String(saleId).padStart(5, "0")}`;
}

type SaleItemRowLike = {
  product_id: number | null;
  product_name: string;
  quantity: number;
  price: number;
  subtotal: number;
};

function toSaleDto(row: NonNullable<ReturnType<SaleRepository["findById"]>>, items?: SaleItemRowLike[]): SaleDto {
  return {
    id: row.id,
    receiptNo: row.receipt_no ?? "-",
    subtotal: row.subtotal,
    taxAmount: row.tax_amount,
    discount: row.discount ?? 0,
    total: row.total,
    paymentMethod: row.payment_method,
    amountPaid: row.amount_paid,
    changeDue: row.change_due,
    cashierName: row.cashier_name,
    note: row.note ?? "",
    sessionId: row.session_id,
    createdAt: row.created_at,
    items: items?.map((i) => ({
      productId: i.product_id,
      productName: i.product_name,
      quantity: i.quantity,
      price: i.price,
      subtotal: i.subtotal,
    })),
  };
}
