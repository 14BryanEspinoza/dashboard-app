import type { ProductId } from "./product";

export type OrderId = string;

export interface Order {
  readonly id: OrderId;
  client: string;
  readonly productId: ProductId;
  readonly productName: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly createdAt: string;
}

export interface NewOrderInput {
  client: string;
  productId: ProductId;
  quantity: number;
}
