import { describe, expect, it } from "vite-plus/test";
import type { Order, Product } from "@models";
import {
  categoryCounts,
  clientSummaries,
  filterOrders,
  filterProducts,
  inventoryValue,
  lowestStockProducts,
  lowStockProducts,
  monthlySummary,
  orderTotal,
  ordersInMonth,
  productCategories,
  recentOrders,
  revenueByMonth,
  sortOrders,
  sortOrdersByNewest,
  sortProducts,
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

describe("sortOrdersByNewest", () => {
  it("sorts by creation date without mutating the input", () => {
    const orders = [
      makeOrder({ id: "older", createdAt: "2026-11-01T12:00:00.000Z" }),
      makeOrder({ id: "newest", createdAt: "2026-12-01T12:00:00.000Z" }),
      makeOrder({ id: "middle", createdAt: "2026-11-15T12:00:00.000Z" }),
    ];

    const sorted = sortOrdersByNewest(orders);

    expect(sorted.map((order) => order.id)).toEqual(["newest", "middle", "older"]);
    expect(orders.map((order) => order.id)).toEqual(["older", "newest", "middle"]);
  });

  it("limits the recent activity list", () => {
    const orders = Array.from({ length: 7 }, (_, index) =>
      makeOrder({
        id: `o${index}`,
        createdAt: `2026-11-${String(index + 1).padStart(2, "0")}T12:00:00.000Z`,
      }),
    );

    expect(recentOrders(orders).map((order) => order.id)).toEqual(["o6", "o5", "o4", "o3", "o2"]);
    expect(recentOrders(orders, 2).map((order) => order.id)).toEqual(["o6", "o5"]);
  });
});

describe("lowestStockProducts", () => {
  const products = [
    makeProduct({ id: "p1", name: "Café", stock: 10 }),
    makeProduct({ id: "p2", name: "Té", stock: 3 }),
    makeProduct({ id: "p3", name: "Azúcar", stock: 3 }),
    makeProduct({ id: "p4", name: "Jugo", stock: 7 }),
    makeProduct({ id: "p5", name: "Galletas", stock: 1 }),
    makeProduct({ id: "p6", name: "Arroz", stock: 20 }),
  ];

  it("returns the five lowest stocks ascending, breaking ties by name", () => {
    expect(lowestStockProducts(products).map((product) => product.id)).toEqual([
      "p5",
      "p3",
      "p2",
      "p4",
      "p1",
    ]);
  });

  it("honours the limit and does not mutate the input", () => {
    expect(lowestStockProducts(products, 2).map((product) => product.id)).toEqual(["p5", "p3"]);
    expect(products.map((product) => product.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6"]);
  });

  it("returns an empty list when there are no products", () => {
    expect(lowestStockProducts([])).toEqual([]);
  });
});

describe("categoryCounts", () => {
  it("groups products per trimmed category and sorts by count then name", () => {
    const products = [
      makeProduct({ id: "p1", category: "Bebidas" }),
      makeProduct({ id: "p2", category: "Bebidas" }),
      makeProduct({ id: "p3", category: "Granos" }),
      makeProduct({ id: "p4", category: "Granos" }),
      makeProduct({ id: "p5", category: "  " }),
    ];

    expect(categoryCounts(products)).toEqual([
      { category: "Bebidas", count: 2 },
      { category: "Granos", count: 2 },
      { category: "Sin categoría", count: 1 },
    ]);
  });

  it("returns an empty list when there are no products", () => {
    expect(categoryCounts([])).toEqual([]);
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

describe("order filters and sorts", () => {
  const orders = [
    makeOrder({ id: "o1", createdAt: "2026-12-01T12:00:00.000Z", quantity: 1, unitPrice: 100 }),
    makeOrder({ id: "o2", createdAt: "2026-11-01T12:00:00.000Z", quantity: 2, unitPrice: 50 }),
    makeOrder({ id: "o3", createdAt: "2026-12-10T12:00:00.000Z", quantity: 3, unitPrice: 10 }),
  ];

  it("filters by client or product without accents or case", () => {
    expect(filterOrders(orders, "CAFÉ").map((order) => order.id)).toEqual(["o1", "o2", "o3"]);
    expect(filterOrders(orders, "ana").map((order) => order.id)).toEqual(["o1", "o2", "o3"]);
    expect(filterOrders(orders, "jugo")).toEqual([]);
    expect(filterOrders(orders, "  ")).toHaveLength(3);
  });

  it("sorts by date and by total without mutating the input", () => {
    expect(sortOrders(orders, "newest").map((order) => order.id)).toEqual(["o3", "o1", "o2"]);
    expect(sortOrders(orders, "oldest").map((order) => order.id)).toEqual(["o2", "o1", "o3"]);
    expect(sortOrders(orders, "highest").map((order) => order.id)).toEqual(["o1", "o2", "o3"]);
    expect(sortOrders(orders, "lowest").map((order) => order.id)).toEqual(["o3", "o1", "o2"]);
    expect(orders.map((order) => order.id)).toEqual(["o1", "o2", "o3"]);
  });
});

describe("product filters and sorts", () => {
  const products = [
    makeProduct({ id: "p1", name: "Café", category: "Bebidas", stock: 10, price: 50 }),
    makeProduct({ id: "p2", name: "Té", category: "Bebidas", stock: 3, price: 20 }),
    makeProduct({ id: "p3", name: "Arroz", category: "Granos", stock: 7, price: 30 }),
  ];

  it("lists trimmed categories once, sorted", () => {
    const withBlank = [...products, makeProduct({ id: "p4", category: "  " })];

    expect(productCategories(withBlank)).toEqual(["Bebidas", "Granos"]);
  });

  it("combines the name query with the category", () => {
    expect(filterProducts(products, { query: "te" }).map((product) => product.id)).toEqual(["p2"]);
    expect(filterProducts(products, { category: "Bebidas" }).map((product) => product.id)).toEqual([
      "p1",
      "p2",
    ]);
    expect(
      filterProducts(products, { query: "cafe", category: "Granos" }).map((product) => product.id),
    ).toEqual([]);
  });

  it("sorts by name, stock and price without mutating the input", () => {
    expect(sortProducts(products, "name").map((product) => product.id)).toEqual(["p3", "p1", "p2"]);
    expect(sortProducts(products, "stock-asc").map((product) => product.id)).toEqual([
      "p2",
      "p3",
      "p1",
    ]);
    expect(sortProducts(products, "stock-desc").map((product) => product.id)).toEqual([
      "p1",
      "p3",
      "p2",
    ]);
    expect(sortProducts(products, "price-asc").map((product) => product.id)).toEqual([
      "p2",
      "p3",
      "p1",
    ]);
    expect(sortProducts(products, "price-desc").map((product) => product.id)).toEqual([
      "p1",
      "p3",
      "p2",
    ]);
    expect(products.map((product) => product.id)).toEqual(["p1", "p2", "p3"]);
  });
});

describe("revenueByMonth", () => {
  it("returns the requested months oldest first, using Managua months", () => {
    const orders = [
      makeOrder({ id: "oct", createdAt: "2026-10-10T12:00:00.000Z", unitPrice: 100 }),
      makeOrder({ id: "nov", createdAt: "2026-11-10T12:00:00.000Z", unitPrice: 200 }),
      makeOrder({ id: "dec", createdAt: "2026-12-10T12:00:00.000Z", unitPrice: 300 }),
      makeOrder({ id: "late-nov", createdAt: "2026-12-01T05:00:00.000Z", unitPrice: 400 }),
    ];

    const points = revenueByMonth(orders, new Date("2026-12-15T12:00:00.000Z"), 3);

    expect(points.map((point) => point.key)).toEqual(["2026-10", "2026-11", "2026-12"]);
    expect(points.map((point) => point.label)).toEqual(["Oct 26", "Nov 26", "Dic 26"]);
    expect(points.map((point) => point.revenue)).toEqual([100, 600, 300]);
    expect(points.map((point) => point.count)).toEqual([1, 2, 1]);
  });

  it("supports a full year and clamps invalid ranges", () => {
    const reference = new Date("2026-12-15T12:00:00.000Z");

    expect(revenueByMonth([], reference, 12)).toHaveLength(12);
    expect(revenueByMonth([], reference, 0)).toHaveLength(1);
    expect(revenueByMonth([], reference, 12)[0].key).toBe("2026-01");
  });
});

describe("clientSummaries", () => {
  it("aggregates count, revenue and last order per trimmed client", () => {
    const orders = [
      makeOrder({ id: "a1", client: "Ana", createdAt: "2026-12-10T12:00:00.000Z", unitPrice: 100 }),
      makeOrder({ id: "a2", client: "Ana", createdAt: "2026-12-12T12:00:00.000Z", unitPrice: 50 }),
      makeOrder({
        id: "l1",
        client: "Luis",
        createdAt: "2026-11-01T12:00:00.000Z",
        unitPrice: 200,
      }),
      makeOrder({ id: "x1", client: "   ", createdAt: "2026-11-02T12:00:00.000Z", unitPrice: 10 }),
    ];

    expect(clientSummaries(orders)).toEqual([
      { name: "Luis", orderCount: 1, revenue: 200, lastOrderAt: "2026-11-01T12:00:00.000Z" },
      { name: "Ana", orderCount: 2, revenue: 150, lastOrderAt: "2026-12-12T12:00:00.000Z" },
      { name: "Sin nombre", orderCount: 1, revenue: 10, lastOrderAt: "2026-11-02T12:00:00.000Z" },
    ]);
  });

  it("returns an empty list without orders", () => {
    expect(clientSummaries([])).toEqual([]);
  });
});
