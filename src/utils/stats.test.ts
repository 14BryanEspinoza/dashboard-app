import { describe, expect, it } from "vite-plus/test";
import type { Order, Product } from "@models";
import {
  inventoryValue,
  lowStockProducts,
  monthlySummary,
  orderTotal,
  ordersInMonth,
  totalRevenue,
  totalStock,
} from "@utils/stats";

const makeOrder = (overrides: Partial<Order> = {}): Order => ({
  id: "o1",
  client: "Ana",
  productId: "p1",
  productName: "Café",
  quantity: 1,
  unitPrice: 100,
  createdAt: "2026-11-15T12:00:00.000Z",
  ...overrides,
});

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: "p1",
  name: "Café",
  category: "Bebidas",
  stock: 10,
  price: 50,
  ...overrides,
});

describe("sales and inventory selectors", () => {
  it("derives the order total from quantity and unit price", () => {
    expect(orderTotal(makeOrder({ quantity: 3, unitPrice: 12.5 }))).toBe(37.5);
  });

  it("sums revenue across orders", () => {
    const orders = [
      makeOrder({ id: "o1", quantity: 2, unitPrice: 10 }),
      makeOrder({ id: "o2", quantity: 1, unitPrice: 5 }),
    ];

    expect(totalRevenue(orders)).toBe(25);
  });

  it("values inventory as stock times price", () => {
    const products = [
      makeProduct({ id: "p1", stock: 2, price: 10 }),
      makeProduct({ id: "p2", stock: 3, price: 5 }),
    ];

    expect(inventoryValue(products)).toBe(35);
  });

  it("sums total stock", () => {
    expect(totalStock([makeProduct({ stock: 2 }), makeProduct({ stock: 4 })])).toBe(6);
  });

  it("filters low stock products using an inclusive threshold", () => {
    const products = [
      makeProduct({ id: "p1", stock: 1 }),
      makeProduct({ id: "p2", stock: 5 }),
      makeProduct({ id: "p3", stock: 6 }),
    ];

    expect(lowStockProducts(products).map((product) => product.id)).toEqual(["p1", "p2"]);
    expect(lowStockProducts(products, 1).map((product) => product.id)).toEqual(["p1"]);
  });
});

describe("ordersInMonth", () => {
  it("buckets by the Managua calendar, not by UTC", () => {
    const lateNovember = makeOrder({ createdAt: "2026-12-01T05:00:00.000Z" });

    expect(ordersInMonth([lateNovember], new Date("2026-12-15T12:00:00.000Z"))).toHaveLength(0);
    expect(ordersInMonth([lateNovember], new Date("2026-11-15T12:00:00.000Z"))).toHaveLength(1);
  });

  it("separates adjacent Managua months around a UTC boundary", () => {
    const lateNovember = makeOrder({ id: "nov", createdAt: "2026-12-01T05:00:00.000Z" });
    const earlyDecember = makeOrder({
      id: "dec",
      createdAt: "2026-12-02T05:00:00.000Z",
    });

    const december = ordersInMonth(
      [lateNovember, earlyDecember],
      new Date("2026-12-15T12:00:00.000Z"),
    );

    expect(december.map((order) => order.id)).toEqual(["dec"]);
  });
});

describe("monthlySummary", () => {
  it("reports current and previous month counts and revenue", () => {
    const orders = [
      makeOrder({
        id: "previous",
        createdAt: "2026-11-10T12:00:00.000Z",
        quantity: 1,
        unitPrice: 100,
      }),
      makeOrder({
        id: "current",
        createdAt: "2026-12-10T12:00:00.000Z",
        quantity: 2,
        unitPrice: 75,
      }),
    ];

    const summary = monthlySummary(orders, new Date("2026-12-15T12:00:00.000Z"));

    expect(summary.currentMonth).toEqual({ count: 1, revenue: 150 });
    expect(summary.previousMonth).toEqual({ count: 1, revenue: 100 });
    expect(summary.trendPercentage).toBeCloseTo(50);
  });

  it("returns a null trend when the previous month has no orders", () => {
    const orders = [
      makeOrder({ createdAt: "2026-12-10T12:00:00.000Z", quantity: 1, unitPrice: 80 }),
    ];

    const summary = monthlySummary(orders, new Date("2026-12-15T12:00:00.000Z"));

    expect(summary.previousMonth).toEqual({ count: 0, revenue: 0 });
    expect(summary.trendPercentage).toBeNull();
  });

  it("returns a null trend when both months are empty", () => {
    const summary = monthlySummary([], new Date("2026-12-15T12:00:00.000Z"));

    expect(summary).toEqual({
      currentMonth: { count: 0, revenue: 0 },
      previousMonth: { count: 0, revenue: 0 },
      trendPercentage: null,
    });
  });

  it("uses the Managua month when the timestamp is near a UTC boundary", () => {
    const orders = [makeOrder({ createdAt: "2026-12-01T05:00:00.000Z", unitPrice: 100 })];

    const summary = monthlySummary(orders, new Date("2026-12-15T12:00:00.000Z"));

    expect(summary.currentMonth).toEqual({ count: 0, revenue: 0 });
    expect(summary.previousMonth).toEqual({ count: 1, revenue: 100 });
  });
});
