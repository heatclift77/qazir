import { z } from "zod";

export const createProductSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(1, "SKU wajib diisi")
    .max(32, "SKU maksimal 32 karakter")
    .transform((v) => v.toUpperCase()),
  name: z.string().trim().min(1, "Nama produk wajib diisi").max(120),
  category: z.string().trim().max(60).default(""),
  price: z.coerce.number().int("Harga harus bilangan bulat").min(0, "Harga tidak boleh negatif"),
  stock: z.coerce.number().int("Stok harus bilangan bulat").min(0, "Stok tidak boleh negatif"),
});

export const updateProductSchema = createProductSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const listProductsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(500).default(20),
  includeInactive: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
