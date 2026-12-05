import { z } from "zod";
import type { InventoryState, PersistedInventory } from "./inventory";
import type { NewOrderInput, Order } from "./order";
import type { NewProductInput, Product } from "./product";

export const productSchema = z.object({
  id: z.string({ error: "El identificador es obligatorio" }).min(1, {
    error: "El identificador es obligatorio",
  }),
  name: z.string({ error: "El nombre es obligatorio" }).min(1, {
    error: "El nombre es obligatorio",
  }),
  category: z.string({ error: "La categoría es obligatoria" }).min(1, {
    error: "La categoría es obligatoria",
  }),
  stock: z
    .number({ error: "El stock debe ser un número" })
    .int({ error: "El stock debe ser un número entero" })
    .min(0, { error: "El stock no puede ser negativo" }),
  price: z
    .number({ error: "El precio debe ser un número" })
    .min(0, { error: "El precio no puede ser negativo" }),
}) satisfies z.ZodType<Product>;

export const orderSchema = z.object({
  id: z.string({ error: "El identificador es obligatorio" }).min(1, {
    error: "El identificador es obligatorio",
  }),
  client: z.string({ error: "El cliente es obligatorio" }).min(1, {
    error: "El cliente es obligatorio",
  }),
  productId: z.string({ error: "El producto es obligatorio" }).min(1, {
    error: "El producto es obligatorio",
  }),
  productName: z
    .string({ error: "El nombre del producto es obligatorio" })
    .min(1, { error: "El nombre del producto es obligatorio" }),
  quantity: z
    .number({ error: "La cantidad debe ser un número" })
    .int({ error: "La cantidad debe ser un número entero" })
    .positive({ error: "La cantidad debe ser mayor que cero" }),
  unitPrice: z
    .number({ error: "El precio unitario debe ser un número" })
    .min(0, { error: "El precio unitario no puede ser negativo" }),
  createdAt: z.iso.datetime({ error: "La fecha de creación no es válida" }),
}) satisfies z.ZodType<Order>;

export const inventorySchema = z.object({
  products: z.array(productSchema),
  orders: z.array(orderSchema),
}) satisfies z.ZodType<InventoryState>;

export const persistedInventorySchema = z.object({
  version: z.literal(1),
  state: inventorySchema,
}) satisfies z.ZodType<PersistedInventory>;

export const productFormSchema = z.object({
  name: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(1, { error: "El nombre es obligatorio" }),
  category: z
    .string({ error: "La categoría es obligatoria" })
    .trim()
    .min(1, { error: "La categoría es obligatoria" }),
  stock: z
    .string({ error: "El stock es obligatorio" })
    .trim()
    .min(1, { error: "El stock es obligatorio" })
    .pipe(
      z.coerce
        .number<string>({ error: "El stock debe ser un número válido" })
        .int({ error: "El stock debe ser un número entero" })
        .min(0, { error: "El stock no puede ser negativo" }),
    ),
  price: z
    .string({ error: "El precio es obligatorio" })
    .trim()
    .min(1, { error: "El precio es obligatorio" })
    .pipe(
      z.coerce
        .number<string>({ error: "El precio debe ser un número válido" })
        .min(0, { error: "El precio no puede ser negativo" }),
    ),
}) satisfies z.ZodType<NewProductInput, unknown>;

export const productEditFormSchema = z.object({
  name: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(1, { error: "El nombre es obligatorio" }),
  category: z
    .string({ error: "La categoría es obligatoria" })
    .trim()
    .min(1, { error: "La categoría es obligatoria" }),
  price: z
    .string({ error: "El precio es obligatorio" })
    .trim()
    .min(1, { error: "El precio es obligatorio" })
    .pipe(
      z.coerce
        .number<string>({ error: "El precio debe ser un número válido" })
        .min(0, { error: "El precio no puede ser negativo" }),
    ),
}) satisfies z.ZodType<Pick<Product, "name" | "category" | "price">, unknown>;

export const orderFormSchema = z.object({
  client: z
    .string({ error: "El cliente es obligatorio" })
    .trim()
    .min(3, {
      error: (issue) =>
        typeof issue.input === "string" && issue.input.trim() === ""
          ? "El cliente es obligatorio"
          : "El cliente debe tener al menos 3 caracteres",
    })
    .max(80, { error: "El cliente no puede superar los 80 caracteres" }),
  productId: z
    .string({ error: "Seleccione un producto" })
    .min(1, { error: "Seleccione un producto" }),
  quantity: z
    .string({ error: "La cantidad es obligatoria" })
    .trim()
    .min(1, { error: "La cantidad es obligatoria" })
    .pipe(
      z.coerce
        .number<string>({ error: "La cantidad debe ser un número válido" })
        .int({ error: "La cantidad debe ser un número entero" })
        .positive({ error: "La cantidad debe ser mayor que cero" }),
    ),
}) satisfies z.ZodType<NewOrderInput, unknown>;
