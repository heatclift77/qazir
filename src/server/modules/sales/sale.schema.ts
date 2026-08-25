import { z } from "zod";

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive("Produk tidak valid"),
        quantity: z.coerce
          .number()
          .int()
          .positive("Jumlah minimal 1")
          .max(9999, "Jumlah terlalu besar"),
      })
    )
    .min(1, "Keranjang tidak boleh kosong"),
  paymentMethod: z.enum(["cash", "qris", "card"]).default("cash"),
  discount: z.coerce.number().int().min(0).default(0),
  amountPaid: z.coerce.number().int().min(0).optional(),
  note: z.string().trim().max(255).default(""),
});

export const listSalesQuerySchema = z.object({
  search: z.string().trim().max(64).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** Bentuk input yang diterima service sebelum parsing Zod (nilai opsional dinormalisasi di service). */
export interface CheckoutServiceInput {
  items: Array<{ productId: number; quantity: number }>;
  paymentMethod?: "cash" | "qris" | "card";
  discount?: number;
  amountPaid?: number;
  note?: string;
}

export type ListSalesQuery = z.infer<typeof listSalesQuerySchema>;
export type PaymentMethod = NonNullable<CheckoutServiceInput["paymentMethod"]>;
