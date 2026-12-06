import type { Order, Product } from "@models";
import { orderTotal } from "./stats";

const escapeField = (value: string): string =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export const toCsv = (headers: readonly string[], rows: readonly (readonly string[])[]): string => {
  const lines = [headers, ...rows].map((row) => row.map(escapeField).join(","));

  return `\uFEFF${lines.join("\r\n")}\r\n`;
};

export const ordersToCsv = (orders: readonly Order[]): string =>
  toCsv(
    ["ID", "Fecha (ISO)", "Cliente", "Producto", "Cantidad", "Precio unitario", "Total"],
    orders.map((order) => [
      order.id,
      order.createdAt,
      order.client,
      order.productName,
      String(order.quantity),
      String(order.unitPrice),
      String(orderTotal(order)),
    ]),
  );

export const productsToCsv = (products: readonly Product[]): string =>
  toCsv(
    ["ID", "Nombre", "Categoría", "Stock", "Precio"],
    products.map((product) => [
      product.id,
      product.name,
      product.category,
      String(product.stock),
      String(product.price),
    ]),
  );
