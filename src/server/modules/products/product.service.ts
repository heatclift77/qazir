import { HttpError } from "@/server/lib/http";
import {
  toProductDto,
  type CreateProductValues,
  type ListProductsFilter,
  type Paginated,
  type ProductDto,
  type ProductRepository,
} from "./product.repository";
import type { CreateProductInput, UpdateProductInput } from "./product.schema";

export interface ProductService {
  list(filter: ListProductsFilter): Promise<Paginated<ProductDto>>;
  getById(id: number): ProductDto;
  create(input: CreateProductInput): ProductDto;
  update(id: number, input: UpdateProductInput): ProductDto;
  archive(id: number): void;
}

export function createProductService(products: ProductRepository): ProductService {
  return {
    async list(filter: ListProductsFilter) {
      const result = products.list(filter);
      return { ...result, data: result.data.map(toProductDto) };
    },

    getById(id: number): ProductDto {
      const product = products.findById(id);
      if (!product) throw new HttpError(404, "Produk tidak ditemukan");
      return toProductDto(product);
    },

    create(input: CreateProductInput): ProductDto {
      if (products.findBySku(input.sku)) {
        throw new HttpError(409, `SKU "${input.sku}" sudah digunakan`);
      }
      const values: CreateProductValues = input;
      return toProductDto(products.create(values));
    },

    update(id: number, input: UpdateProductInput): ProductDto {
      const existing = products.findById(id);
      if (!existing) throw new HttpError(404, "Produk tidak ditemukan");

      if (input.sku && products.findBySku(input.sku, id)) {
        throw new HttpError(409, `SKU "${input.sku}" sudah digunakan produk lain`);
      }

      const updated = products.update(id, {
        ...input,
        isActive: input.isActive ?? undefined,
      });
      return toProductDto(updated!);
    },

    archive(id: number): void {
      const existing = products.findById(id);
      if (!existing) throw new HttpError(404, "Produk tidak ditemukan");
      products.update(id, { isActive: false });
    },
  };
}
