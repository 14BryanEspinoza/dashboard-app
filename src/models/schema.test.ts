import { describe, expect, it } from "vite-plus/test";
import {
  inventorySchema,
  orderFormSchema,
  orderSchema,
  productFormSchema,
  productSchema,
} from "@models/schema";

const validProduct = {
  id: "p1",
  name: "Café",
  category: "Bebidas",
  stock: 10,
  price: 50,
};

const validOrder = {
  id: "o1",
  client: "Ana",
  productId: "p1",
  productName: "Café",
  quantity: 2,
  unitPrice: 50,
  createdAt: "2026-12-01T05:00:00.000Z",
};

const expectIssues = (
  result: { success: true } | { success: false; error: { issues: { message: string }[] } },
  expected: string[],
) => {
  if (result.success) throw new Error("Expected validation to fail");

  expect(result.error.issues.map((issue) => issue.message)).toEqual(expected);
};

describe("storage schemas", () => {
  it("accepts a valid product", () => {
    expect(productSchema.parse(validProduct)).toEqual(validProduct);
  });

  it("rejects a negative or fractional stock", () => {
    expectIssues(productSchema.safeParse({ ...validProduct, stock: -1 }), [
      "El stock no puede ser negativo",
    ]);
    expectIssues(productSchema.safeParse({ ...validProduct, stock: 1.5 }), [
      "El stock debe ser un número entero",
    ]);
  });

  it("rejects a negative price", () => {
    expectIssues(productSchema.safeParse({ ...validProduct, price: -0.5 }), [
      "El precio no puede ser negativo",
    ]);
  });

  it("accepts a valid order", () => {
    expect(orderSchema.parse(validOrder)).toEqual(validOrder);
  });

  it("rejects an invalid creation date", () => {
    expectIssues(orderSchema.safeParse({ ...validOrder, createdAt: "not-a-date" }), [
      "La fecha de creación no es válida",
    ]);
  });

  it("accepts a complete inventory and rejects an incomplete one", () => {
    expect(
      inventorySchema.safeParse({ products: [validProduct], orders: [validOrder] }).success,
    ).toBe(true);
    expect(inventorySchema.safeParse({ products: [validProduct] }).success).toBe(false);
  });
});

describe("productFormSchema", () => {
  const validForm = {
    name: "Café",
    category: "Bebidas",
    stock: "10",
    price: "50.5",
  };

  it("coerces numeric strings", () => {
    expect(productFormSchema.parse(validForm)).toEqual({
      name: "Café",
      category: "Bebidas",
      stock: 10,
      price: 50.5,
    });
  });

  it("requires every field with a field-specific message", () => {
    expectIssues(productFormSchema.safeParse({ name: "", category: "", stock: "", price: "" }), [
      "El nombre es obligatorio",
      "La categoría es obligatoria",
      "El stock es obligatorio",
      "El precio es obligatorio",
    ]);
  });

  it("rejects non-numeric values", () => {
    expectIssues(productFormSchema.safeParse({ ...validForm, stock: "abc", price: "abc" }), [
      "El stock debe ser un número válido",
      "El precio debe ser un número válido",
    ]);
  });

  it("rejects negative values", () => {
    expectIssues(productFormSchema.safeParse({ ...validForm, stock: "-1", price: "-1" }), [
      "El stock no puede ser negativo",
      "El precio no puede ser negativo",
    ]);
  });

  it("rejects a fractional stock", () => {
    expectIssues(productFormSchema.safeParse({ ...validForm, stock: "2.5" }), [
      "El stock debe ser un número entero",
    ]);
  });

  it("treats whitespace-only names as missing", () => {
    expectIssues(productFormSchema.safeParse({ ...validForm, name: "   ", category: "  " }), [
      "El nombre es obligatorio",
      "La categoría es obligatoria",
    ]);
  });
});

describe("orderFormSchema", () => {
  const validForm = {
    client: "Ana Pérez",
    productId: "p1",
    quantity: "2",
  };

  it("coerces the quantity", () => {
    expect(orderFormSchema.parse(validForm)).toEqual({
      client: "Ana Pérez",
      productId: "p1",
      quantity: 2,
    });
  });

  it("requires the client", () => {
    expectIssues(orderFormSchema.safeParse({ ...validForm, client: "" }), [
      "El cliente es obligatorio",
    ]);
    expectIssues(orderFormSchema.safeParse({ ...validForm, client: "   " }), [
      "El cliente es obligatorio",
    ]);
  });

  it("enforces the client length", () => {
    expectIssues(orderFormSchema.safeParse({ ...validForm, client: "ab" }), [
      "El cliente debe tener al menos 3 caracteres",
    ]);
    expectIssues(orderFormSchema.safeParse({ ...validForm, client: "a".repeat(81) }), [
      "El cliente no puede superar los 80 caracteres",
    ]);
  });

  it("requires a product", () => {
    expectIssues(orderFormSchema.safeParse({ ...validForm, productId: "" }), [
      "Seleccione un producto",
    ]);
  });

  it("requires a positive integer quantity", () => {
    expectIssues(orderFormSchema.safeParse({ ...validForm, quantity: "" }), [
      "La cantidad es obligatoria",
    ]);
    expectIssues(orderFormSchema.safeParse({ ...validForm, quantity: "abc" }), [
      "La cantidad debe ser un número válido",
    ]);
    expectIssues(orderFormSchema.safeParse({ ...validForm, quantity: "-1" }), [
      "La cantidad debe ser mayor que cero",
    ]);
    expectIssues(orderFormSchema.safeParse({ ...validForm, quantity: "0" }), [
      "La cantidad debe ser mayor que cero",
    ]);
    expectIssues(orderFormSchema.safeParse({ ...validForm, quantity: "2.5" }), [
      "La cantidad debe ser un número entero",
    ]);
  });
});
