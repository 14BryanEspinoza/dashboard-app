import type { Order, Product } from "@models";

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

export const sortOrdersByNewest = (orders: Order[]): Order[] =>
  [...orders].sort((left, right) => right.createdAt.localeCompare(left.createdAt));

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
