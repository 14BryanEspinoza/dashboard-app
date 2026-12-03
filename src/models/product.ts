export type ProductId = string;

export interface Product {
  readonly id: ProductId;
  name: string;
  category: string;
  stock: number;
  price: number;
}

export type NewProductInput = Omit<Product, "id">;
