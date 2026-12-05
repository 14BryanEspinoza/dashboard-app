import type { InventoryState } from "./inventory";
import type { Order } from "./order";
import type { Product } from "./product";

const DEMO_TIME_ZONE = "America/Managua";

const DEMO_PRODUCTS: readonly Product[] = [
  { id: "demo-product-1", name: "Café de altura", category: "Bebidas", stock: 40, price: 180 },
  { id: "demo-product-2", name: "Agua de coco", category: "Bebidas", stock: 60, price: 45 },
  { id: "demo-product-3", name: "Arroz de grano largo", category: "Granos", stock: 80, price: 32 },
  { id: "demo-product-4", name: "Frijoles rojos", category: "Granos", stock: 70, price: 48 },
  { id: "demo-product-5", name: "Azúcar morena", category: "Despensa", stock: 50, price: 28 },
  { id: "demo-product-6", name: "Aceite de ajonjolí", category: "Despensa", stock: 35, price: 95 },
  { id: "demo-product-7", name: "Queso fresco", category: "Lácteos", stock: 25, price: 120 },
  { id: "demo-product-8", name: "Jabón de coco", category: "Limpieza", stock: 30, price: 35 },
];

const DEMO_CLIENTS: readonly string[] = [
  "María López",
  "Carlos Méndez",
  "Ana Pérez",
  "José Martínez",
  "Lucía Hernández",
  "Pedro Ramírez",
  "Sofía Castillo",
  "Juan Gutiérrez",
  "Daniela Ruiz",
  "Miguel Torres",
  "Karla Espinoza",
  "Roberto Flores",
  "Elena Rivas",
  "Francisco Salazar",
];

interface PreviousOrderScheduleEntry {
  readonly monthOffset: -1 | -2;
  readonly day: number;
}

const CURRENT_MONTH_HOUR_OFFSETS: readonly number[] = [2, 10, 22, 40, 64];

const PREVIOUS_MONTH_SCHEDULE: readonly PreviousOrderScheduleEntry[] = [
  { monthOffset: -1, day: 4 },
  { monthOffset: -1, day: 12 },
  { monthOffset: -1, day: 20 },
  { monthOffset: -1, day: 4 },
  { monthOffset: -1, day: 12 },
  { monthOffset: -2, day: 4 },
  { monthOffset: -2, day: 12 },
  { monthOffset: -2, day: 20 },
  { monthOffset: -2, day: 4 },
];

const yearMonthInManagua = (now: Date): { year: number; monthIndex: number } => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DEMO_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);

  return { year, monthIndex: month - 1 };
};

export const createDemoInventory = (now: Date): InventoryState => {
  const { year, monthIndex } = yearMonthInManagua(now);
  const products: Product[] = DEMO_PRODUCTS.map((product) => ({ ...product }));

  const currentMonthTimestamps = CURRENT_MONTH_HOUR_OFFSETS.map((hours) =>
    new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString(),
  );

  const previousMonthTimestamps = PREVIOUS_MONTH_SCHEDULE.map((entry) =>
    new Date(Date.UTC(year, monthIndex + entry.monthOffset, entry.day, 12, 0, 0)).toISOString(),
  );

  const orders: Order[] = [...currentMonthTimestamps, ...previousMonthTimestamps].map(
    (createdAt, index) => {
      const product = products[index % products.length];

      return {
        id: `demo-order-${index + 1}`,
        client: DEMO_CLIENTS[index],
        productId: product.id,
        productName: product.name,
        quantity: (index % 4) + 1,
        unitPrice: product.price,
        createdAt,
      };
    },
  );

  return { products, orders };
};
