import type { Order } from "./order";
import type { Product } from "./product";

export interface InventoryState {
  products: Product[];
  orders: Order[];
}

export const createEmptyInventory = (): InventoryState => ({
  products: [],
  orders: [],
});
