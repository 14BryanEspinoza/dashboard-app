import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { InventoryState } from "@models";
import { loadInventory, parseInventory, saveInventory, STORAGE_KEY } from "@utils/storage";

const sampleState = (): InventoryState => ({
  products: [{ id: "p1", name: "Café", category: "Bebidas", stock: 10, price: 50 }],
  orders: [
    {
      id: "o1",
      client: "Ana",
      productId: "p1",
      productName: "Café",
      quantity: 2,
      unitPrice: 50,
      createdAt: "2026-11-15T12:00:00.000Z",
    },
  ],
});

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("storage", () => {
  it("exposes the single versioned key", () => {
    expect(STORAGE_KEY).toBe("dashboard-app/inventory:v1");
  });

  it("round-trips an inventory document", () => {
    const state = sampleState();

    expect(saveInventory(state)).toBe(true);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(state));
    expect(loadInventory()).toEqual(state);
  });

  it("returns an empty inventory when the key is absent", () => {
    expect(loadInventory()).toEqual({ products: [], orders: [] });
  });

  it("returns an empty inventory for invalid JSON", () => {
    localStorage.setItem(STORAGE_KEY, "{not-json");

    expect(loadInventory()).toEqual({ products: [], orders: [] });
  });

  it("returns an empty inventory for schema-invalid data", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        products: [{ id: "p1", name: "Café", category: "Bebidas", stock: -1, price: 50 }],
        orders: [],
      }),
    );

    expect(loadInventory()).toEqual({ products: [], orders: [] });
  });

  it("parses a valid document and rejects an invalid one", () => {
    const state = sampleState();

    expect(parseInventory(JSON.stringify(state))).toEqual(state);
    expect(parseInventory("[]")).toBeNull();
    expect(parseInventory("not-json")).toBeNull();
  });

  it("returns false when writing to localStorage fails", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });

    expect(saveInventory(sampleState())).toBe(false);
  });

  it("returns an empty inventory when reading from localStorage fails", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("access denied");
    });

    expect(loadInventory()).toEqual({ products: [], orders: [] });
  });
});
