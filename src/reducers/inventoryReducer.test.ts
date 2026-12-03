import { describe, expect, it } from "vite-plus/test";
import type { InventoryState, Order, Product } from "@models";
import { inventoryReducer, type InventoryAction } from "@reducers/inventoryReducer";

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: "p1",
  name: "Café",
  category: "Bebidas",
  stock: 10,
  price: 50,
  ...overrides,
});

const makeOrder = (overrides: Partial<Order> = {}): Order => ({
  id: "o1",
  client: "Ana",
  productId: "p1",
  productName: "Café",
  quantity: 2,
  unitPrice: 50,
  createdAt: "2026-11-15T12:00:00.000Z",
  ...overrides,
});

const makeState = (): InventoryState => ({
  products: [
    makeProduct(),
    makeProduct({ id: "p2", name: "Té", category: "Bebidas", stock: 3, price: 20 }),
  ],
  orders: [],
});

describe("inventoryReducer", () => {
  describe("product/add", () => {
    it("appends a product with a new normalized name", () => {
      const state = makeState();
      const product = makeProduct({
        id: "p3",
        name: "Jugo",
        category: "Bebidas",
        stock: 4,
        price: 30,
      });

      const next = inventoryReducer(state, { type: "product/add", product });

      expect(next).not.toBe(state);
      expect(next.products).toHaveLength(3);
      expect(next.products[2]).toBe(product);
      expect(next.products[0]).toBe(state.products[0]);
      expect(next.orders).toBe(state.orders);
    });

    it("upserts by case- and diacritic-insensitive name", () => {
      const state = makeState();
      const product = makeProduct({
        id: "new-id",
        name: "CAFE",
        category: "Granos",
        stock: 5,
        price: 99,
      });

      const next = inventoryReducer(state, { type: "product/add", product });

      expect(next.products).toHaveLength(2);
      expect(next.products[0]).not.toBe(state.products[0]);
      expect(next.products[0]).toMatchObject({
        id: "p1",
        name: "Café",
        category: "Granos",
        stock: 15,
        price: 99,
      });
      expect(next.products[1]).toBe(state.products[1]);
    });
  });

  describe("product/remove", () => {
    it("removes the matching product and leaves other references intact", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/remove",
        productId: "p1",
      });

      expect(next).not.toBe(state);
      expect(next.products).toHaveLength(1);
      expect(next.products[0]).toBe(state.products[1]);
      expect(next.orders).toBe(state.orders);
    });

    it("returns the same state when the product does not exist", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/remove",
        productId: "missing",
      });

      expect(next).toBe(state);
    });
  });

  describe("order/add", () => {
    it("appends the order and decrements stock in one pass", () => {
      const state = makeState();
      const order = makeOrder({ quantity: 4 });

      const next = inventoryReducer(state, { type: "order/add", order });

      expect(next).not.toBe(state);
      expect(next.orders).toEqual([order]);
      expect(next.products[0]).not.toBe(state.products[0]);
      expect(next.products[0].stock).toBe(6);
      expect(next.products[1]).toBe(state.products[1]);
      expect(state.products[0].stock).toBe(10);
    });

    it("allows an order that consumes the remaining stock", () => {
      const state = makeState();
      const order = makeOrder({ quantity: 10 });

      const next = inventoryReducer(state, { type: "order/add", order });

      expect(next.products[0].stock).toBe(0);
    });

    it("returns the same state when the product is missing", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "order/add",
        order: makeOrder({ productId: "missing" }),
      });

      expect(next).toBe(state);
    });

    it("returns the same state when stock is insufficient", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "order/add",
        order: makeOrder({ quantity: 11 }),
      });

      expect(next).toBe(state);
      expect(next.orders).toHaveLength(0);
    });
  });

  describe("order/remove", () => {
    it("removes the order without restoring stock", () => {
      const state = makeState();
      state.orders.push(makeOrder());

      const next = inventoryReducer(state, {
        type: "order/remove",
        orderId: "o1",
      });

      expect(next).not.toBe(state);
      expect(next.orders).toHaveLength(0);
      expect(next.products).toBe(state.products);
    });

    it("returns the same state when the order does not exist", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "order/remove",
        orderId: "missing",
      });

      expect(next).toBe(state);
    });
  });

  describe("inventory/replace", () => {
    it("returns the provided state", () => {
      const state = makeState();
      const replacement: InventoryState = { products: [], orders: [] };

      expect(inventoryReducer(state, { type: "inventory/replace", state: replacement })).toBe(
        replacement,
      );
    });
  });

  it("falls through to the exhaustiveness guard for unknown action types", () => {
    const state = makeState();
    const unknown = { type: "inventory/unknown" } as unknown as InventoryAction;

    expect(inventoryReducer(state, unknown)).toBe(unknown);
  });
});
