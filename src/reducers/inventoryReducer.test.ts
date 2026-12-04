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

    it("refuses a duplicate name instead of merging", () => {
      const state = makeState();
      const product = makeProduct({
        id: "new-id",
        name: "CAFE",
        category: "Granos",
        stock: 5,
        price: 99,
      });

      const next = inventoryReducer(state, { type: "product/add", product });

      expect(next).toBe(state);
      expect(next.products).toHaveLength(2);
      expect(next.products[0]).toBe(state.products[0]);
      expect(next.products[0]).toMatchObject({ category: "Bebidas", stock: 10, price: 50 });
    });
  });

  describe("product/restock", () => {
    it("adds stock and touches nothing else", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/restock",
        productId: "p1",
        quantity: 5,
      });

      expect(next).not.toBe(state);
      expect(next.products[0]).not.toBe(state.products[0]);
      expect(next.products[0]).toMatchObject({
        id: "p1",
        name: "Café",
        category: "Bebidas",
        stock: 15,
        price: 50,
      });
      expect(next.products[1]).toBe(state.products[1]);
      expect(next.orders).toBe(state.orders);
      expect(state.products[0].stock).toBe(10);
    });

    it("returns the same state for a missing product", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/restock",
        productId: "missing",
        quantity: 5,
      });

      expect(next).toBe(state);
    });

    it("returns the same state for a non-positive or fractional quantity", () => {
      const state = makeState();

      expect(
        inventoryReducer(state, { type: "product/restock", productId: "p1", quantity: 0 }),
      ).toBe(state);
      expect(
        inventoryReducer(state, { type: "product/restock", productId: "p1", quantity: -2 }),
      ).toBe(state);
      expect(
        inventoryReducer(state, { type: "product/restock", productId: "p1", quantity: 1.5 }),
      ).toBe(state);
    });
  });

  describe("product/update", () => {
    it("updates name, category and price without touching stock", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/update",
        productId: "p1",
        input: { name: "Café molido", category: "Granos", price: 75 },
      });

      expect(next).not.toBe(state);
      expect(next.products[0]).not.toBe(state.products[0]);
      expect(next.products[0]).toMatchObject({
        id: "p1",
        name: "Café molido",
        category: "Granos",
        stock: 10,
        price: 75,
      });
      expect(next.products[1]).toBe(state.products[1]);
    });

    it("refuses a name that collides with another product", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/update",
        productId: "p1",
        input: { name: "TE", category: "Bebidas", price: 50 },
      });

      expect(next).toBe(state);
    });

    it("accepts the same name for the same product", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/update",
        productId: "p1",
        input: { name: "CAFÉ", category: "Bebidas", price: 60 },
      });

      expect(next).not.toBe(state);
      expect(next.products[0]).toMatchObject({ name: "CAFÉ", price: 60, stock: 10 });
    });

    it("returns the same state for a missing product", () => {
      const state = makeState();

      const next = inventoryReducer(state, {
        type: "product/update",
        productId: "missing",
        input: { name: "Jugo", category: "Bebidas", price: 30 },
      });

      expect(next).toBe(state);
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

    it("returns the same state for a non-positive or fractional quantity", () => {
      const state = makeState();

      for (const quantity of [0, -1, 1.5]) {
        expect(inventoryReducer(state, { type: "order/add", order: makeOrder({ quantity }) })).toBe(
          state,
        );
      }
    });

    it("returns the same state for a duplicate order id", () => {
      const state = makeState();
      state.orders.push(makeOrder({ id: "o1" }));

      const next = inventoryReducer(state, {
        type: "order/add",
        order: makeOrder({ id: "o1" }),
      });

      expect(next).toBe(state);
      expect(next.products[0].stock).toBe(10);
    });
  });

  describe("order/remove", () => {
    it("removes the order and restores the reserved stock", () => {
      const state = makeState();
      const order = makeOrder({ quantity: 4 });
      const withOrder = inventoryReducer(state, { type: "order/add", order });

      const next = inventoryReducer(withOrder, {
        type: "order/remove",
        orderId: order.id,
      });

      expect(next).not.toBe(withOrder);
      expect(next.orders).toHaveLength(0);
      expect(next.products[0]).not.toBe(withOrder.products[0]);
      expect(next.products[0].stock).toBe(10);
      expect(next.products[1]).toBe(withOrder.products[1]);
    });

    it("removes the order without stock changes when its product is gone", () => {
      const state = makeState();
      state.orders.push(makeOrder({ productId: "missing" }));

      const next = inventoryReducer(state, {
        type: "order/remove",
        orderId: "o1",
      });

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
