import type { Order } from "./order";
import type { Product } from "./product";

export interface InventoryState {
  products: Product[];
  orders: Order[];
}

export interface PersistedInventory {
  readonly version: 1;
  readonly state: InventoryState;
}

export const createEmptyInventory = (): InventoryState => ({
  products: [],
  orders: [],
});
