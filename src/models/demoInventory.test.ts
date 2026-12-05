import { describe, expect, it } from "vite-plus/test";
import { createDemoInventory } from "@models";
import { ordersInMonth } from "@utils";

const now = new Date("2026-06-15T18:00:00.000Z");

describe("createDemoInventory", () => {
  it("is deterministic for the same reference date", () => {
    expect(createDemoInventory(now)).toEqual(createDemoInventory(now));
  });

  it("creates eight products with unique ids and positive integer stock", () => {
    const { products } = createDemoInventory(now);

    expect(products).toHaveLength(8);
    expect(new Set(products.map((product) => product.id)).size).toBe(8);

    for (const product of products) {
      expect(product.id).toMatch(/^demo-product-\d+$/);
      expect(Number.isInteger(product.stock)).toBe(true);
      expect(product.stock).toBeGreaterThan(0);
      expect(product.price).toBeGreaterThan(0);
    }

    expect(new Set(products.map((product) => product.category))).toEqual(
      new Set(["Bebidas", "Granos", "Despensa", "Lácteos", "Limpieza"]),
    );
  });

  it("creates fourteen unique orders across at least two months", () => {
    const { orders } = createDemoInventory(now);

    expect(orders).toHaveLength(14);
    expect(new Set(orders.map((order) => order.id)).size).toBe(14);
    expect(new Set(orders.map((order) => order.createdAt.slice(0, 7))).size).toBeGreaterThanOrEqual(
      2,
    );
  });

  it("keeps at least four orders in the reference month", () => {
    const { orders } = createDemoInventory(now);

    expect(ordersInMonth(orders, now).length).toBeGreaterThanOrEqual(4);
  });

  it("covers the current month and the two previous months", () => {
    const { orders } = createDemoInventory(now);

    expect(ordersInMonth(orders, new Date("2026-05-15T18:00:00.000Z")).length).toBeGreaterThan(0);
    expect(ordersInMonth(orders, new Date("2026-04-15T18:00:00.000Z")).length).toBeGreaterThan(0);
  });

  it("keeps order snapshots consistent with the product catalog", () => {
    const { products, orders } = createDemoInventory(now);

    for (const order of orders) {
      const product = products.find((candidate) => candidate.id === order.productId);

      expect(product).toBeDefined();
      expect(order.productName).toBe(product?.name);
      expect(order.unitPrice).toBe(product?.price);
      expect(order.quantity).toBeGreaterThan(0);
    }
  });

  it("never schedules an order in the future", () => {
    const { orders } = createDemoInventory(now);

    for (const order of orders) {
      expect(new Date(order.createdAt).getTime()).toBeLessThanOrEqual(now.getTime());
    }
  });
});
