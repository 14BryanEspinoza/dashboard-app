import { describe, expect, it } from "vite-plus/test";
import type { Product } from "@models";
import { findProductByName } from "@utils/findProductByName";

const products: Product[] = [
  { id: "p1", name: "Café", category: "Bebidas", stock: 10, price: 50 },
  { id: "p2", name: "Té verde", category: "Bebidas", stock: 3, price: 20 },
];

describe("findProductByName", () => {
  it("matches ignoring case", () => {
    expect(findProductByName(products, "café")).toBe(products[0]);
    expect(findProductByName(products, "TÉ VERDE")).toBe(products[1]);
  });

  it("matches ignoring diacritics", () => {
    expect(findProductByName(products, "cafe")).toBe(products[0]);
    expect(findProductByName(products, "te verde")).toBe(products[1]);
  });

  it("returns undefined when nothing matches", () => {
    expect(findProductByName(products, "Jugo")).toBeUndefined();
  });
});
