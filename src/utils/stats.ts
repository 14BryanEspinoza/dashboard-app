import type { Order, Product } from "@models";
import { normalizeText } from "./search";

const DEFAULT_TIME_ZONE = "America/Managua";

interface YearMonth {
  year: number;
  month: number;
}

export interface MonthSummary {
  count: number;
  revenue: number;
}

export interface MonthlySummary {
  currentMonth: MonthSummary;
  previousMonth: MonthSummary;
  trendPercentage: number | null;
}

export const orderTotal = (order: Order): number => order.quantity * order.unitPrice;

export const totalRevenue = (orders: Order[]): number =>
  orders.reduce((total, order) => total + orderTotal(order), 0);

export const inventoryValue = (products: Product[]): number =>
  products.reduce((total, product) => total + product.stock * product.price, 0);

export const totalStock = (products: Product[]): number =>
  products.reduce((total, product) => total + product.stock, 0);

export const lowStockProducts = (products: Product[], threshold = 5): Product[] =>
  products.filter((product) => product.stock <= threshold);

export type OrderSort = "newest" | "oldest" | "highest" | "lowest";

export const sortOrders = (orders: Order[], sort: OrderSort): Order[] => {
  const sorted = [...orders];

  switch (sort) {
    case "oldest":
      return sorted.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
    case "highest":
      return sorted.sort(
        (left, right) =>
          orderTotal(right) - orderTotal(left) || right.createdAt.localeCompare(left.createdAt),
      );
    case "lowest":
      return sorted.sort(
        (left, right) =>
          orderTotal(left) - orderTotal(right) || right.createdAt.localeCompare(left.createdAt),
      );
    default:
      return sorted.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }
};

export const sortOrdersByNewest = (orders: Order[]): Order[] => sortOrders(orders, "newest");

export const filterOrders = (orders: Order[], query: string): Order[] => {
  const normalized = normalizeText(query.trim());

  if (!normalized) return [...orders];

  return orders.filter(
    (order) =>
      normalizeText(order.client).includes(normalized) ||
      normalizeText(order.productName).includes(normalized),
  );
};

export type ProductSort = "name" | "stock-asc" | "stock-desc" | "price-asc" | "price-desc";

export interface ProductFilters {
  query?: string;
  category?: string;
}

export const productCategories = (products: Product[]): string[] =>
  [...new Set(products.map((product) => product.category.trim()).filter(Boolean))].sort(
    (left, right) => left.localeCompare(right),
  );

export const filterProducts = (
  products: Product[],
  { query = "", category = "" }: ProductFilters,
): Product[] => {
  const normalized = normalizeText(query.trim());

  return products.filter((product) => {
    const matchesQuery = !normalized || normalizeText(product.name).includes(normalized);
    const matchesCategory = !category || product.category.trim() === category;

    return matchesQuery && matchesCategory;
  });
};

export const sortProducts = (products: Product[], sort: ProductSort): Product[] => {
  const sorted = [...products];

  switch (sort) {
    case "stock-asc":
      return sorted.sort(
        (left, right) => left.stock - right.stock || left.name.localeCompare(right.name),
      );
    case "stock-desc":
      return sorted.sort(
        (left, right) => right.stock - left.stock || left.name.localeCompare(right.name),
      );
    case "price-asc":
      return sorted.sort(
        (left, right) => left.price - right.price || left.name.localeCompare(right.name),
      );
    case "price-desc":
      return sorted.sort(
        (left, right) => right.price - left.price || left.name.localeCompare(right.name),
      );
    default:
      return sorted.sort((left, right) => left.name.localeCompare(right.name));
  }
};

export const recentOrders = (orders: Order[], limit = 5): Order[] =>
  sortOrdersByNewest(orders).slice(0, limit);

export const lowestStockProducts = (products: Product[], limit = 5): Product[] =>
  [...products]
    .sort((left, right) => left.stock - right.stock || left.name.localeCompare(right.name))
    .slice(0, limit);

export const categoryCounts = (products: Product[]): { category: string; count: number }[] => {
  const counts = new Map<string, number>();

  for (const product of products) {
    const category = product.category.trim() || "Sin categoría";

    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((left, right) => right.count - left.count || left.category.localeCompare(right.category));
};

const yearMonthOf = (date: Date, timeZone: string): YearMonth => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;

  return { year: Number(year), month: Number(month) };
};

const shiftMonth = (value: YearMonth, delta: number): YearMonth => {
  const index = value.year * 12 + (value.month - 1) + delta;

  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

const sameMonth = (left: YearMonth, right: YearMonth): boolean =>
  left.year === right.year && left.month === right.month;

const ordersInYearMonth = (orders: Order[], target: YearMonth, timeZone: string): Order[] =>
  orders.filter((order) => {
    const createdAt = new Date(order.createdAt);

    if (Number.isNaN(createdAt.getTime())) return false;

    return sameMonth(yearMonthOf(createdAt, timeZone), target);
  });

export const ordersInMonth = (
  orders: Order[],
  reference: Date,
  timeZone = DEFAULT_TIME_ZONE,
): Order[] => ordersInYearMonth(orders, yearMonthOf(reference, timeZone), timeZone);

const summarize = (orders: Order[]): MonthSummary => ({
  count: orders.length,
  revenue: totalRevenue(orders),
});

export const monthlySummary = (
  orders: Order[],
  reference: Date,
  timeZone = DEFAULT_TIME_ZONE,
): MonthlySummary => {
  const currentKey = yearMonthOf(reference, timeZone);
  const currentMonth = summarize(ordersInYearMonth(orders, currentKey, timeZone));
  const previousMonth = summarize(ordersInYearMonth(orders, shiftMonth(currentKey, -1), timeZone));

  return {
    currentMonth,
    previousMonth,
    trendPercentage:
      previousMonth.revenue === 0
        ? null
        : ((currentMonth.revenue - previousMonth.revenue) / previousMonth.revenue) * 100,
  };
};

export interface RevenuePoint {
  readonly key: string;
  readonly label: string;
  readonly revenue: number;
  readonly count: number;
}

export const revenueByMonth = (
  orders: Order[],
  reference: Date,
  months: number,
  timeZone = DEFAULT_TIME_ZONE,
): RevenuePoint[] => {
  const current = yearMonthOf(reference, timeZone);
  const count = Math.max(1, Math.floor(months));
  const labelFormatter = new Intl.DateTimeFormat("es-NI", {
    timeZone,
    month: "short",
    year: "2-digit",
  });
  const points: RevenuePoint[] = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const target = shiftMonth(current, -offset);
    const monthOrders = ordersInYearMonth(orders, target, timeZone);
    const label = labelFormatter.format(new Date(Date.UTC(target.year, target.month - 1, 1, 12)));

    points.push({
      key: `${target.year}-${String(target.month).padStart(2, "0")}`,
      label: `${label.charAt(0).toUpperCase()}${label.slice(1)}`,
      revenue: totalRevenue(monthOrders),
      count: monthOrders.length,
    });
  }

  return points;
};

export interface ClientSummary {
  readonly name: string;
  readonly orderCount: number;
  readonly revenue: number;
  readonly lastOrderAt: string;
}

export const clientSummaries = (orders: Order[]): ClientSummary[] => {
  const aggregated = new Map<
    string,
    { orderCount: number; revenue: number; lastOrderAt: string }
  >();

  for (const order of orders) {
    const name = order.client.trim() || "Sin nombre";
    const current = aggregated.get(name);

    aggregated.set(name, {
      orderCount: (current?.orderCount ?? 0) + 1,
      revenue: (current?.revenue ?? 0) + orderTotal(order),
      lastOrderAt:
        current && current.lastOrderAt > order.createdAt ? current.lastOrderAt : order.createdAt,
    });
  }

  return [...aggregated.entries()]
    .map(([name, summary]) => ({ name, ...summary }))
    .sort((left, right) => right.revenue - left.revenue || left.name.localeCompare(right.name));
};
