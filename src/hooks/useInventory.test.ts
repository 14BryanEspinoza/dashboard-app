import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import type { InventoryState } from "@models";
import { useInventory, type AddOrderResult } from "@hooks/useInventory";
import { STORAGE_KEY } from "@utils/storage";

const seededInventory = (): InventoryState => ({
  products: [{ id: "p1", name: "Café", category: "Bebidas", stock: 2, price: 50 }],
  orders: [],
});

beforeEach(() => {
  localStorage.clear();

  if (typeof crypto.randomUUID !== "function") {
    Object.defineProperty(crypto, "randomUUID", {
      configurable: true,
      value: () => "00000000-0000-4000-8000-000000000000",
    });
  }
});

afterEach(() => {
  cleanup();
});

describe("useInventory", () => {
  it("persists after a mutation but not on the first render", () => {
    const { result } = renderHook(() => useInventory());

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    act(() => {
      result.current.addProduct({ name: "Café", category: "Bebidas", stock: 4, price: 50 });
    });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as InventoryState;

    expect(saved.products).toHaveLength(1);
    expect(saved.products[0]).toMatchObject({ name: "Café", category: "Bebidas", stock: 4 });
  });

  it("returns insufficient-stock and does not dispatch", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seededInventory()));

    const { result } = renderHook(() => useInventory());
    let outcome: AddOrderResult | undefined;

    act(() => {
      outcome = result.current.addOrder({ client: "Ana", productId: "p1", quantity: 5 });
    });

    expect(outcome).toEqual({ ok: false, reason: "insufficient-stock" });
    expect(result.current.inventory.orders).toHaveLength(0);
    expect(result.current.inventory.products[0].stock).toBe(2);
  });

  it("returns product-not-found when the product is missing", () => {
    const { result } = renderHook(() => useInventory());
    let outcome: AddOrderResult | undefined;

    act(() => {
      outcome = result.current.addOrder({ client: "Ana", productId: "missing", quantity: 1 });
    });

    expect(outcome).toEqual({ ok: false, reason: "product-not-found" });
    expect(result.current.inventory.orders).toHaveLength(0);
  });

  it("replaces state on a storage event for its own key", () => {
    const { result } = renderHook(() => useInventory());
    const replacement: InventoryState = {
      products: [{ id: "p9", name: "Jugo", category: "Bebidas", stock: 1, price: 30 }],
      orders: [],
    };

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: STORAGE_KEY,
          newValue: JSON.stringify(replacement),
        }),
      );
    });

    expect(result.current.inventory).toEqual(replacement);
  });

  it("ignores storage events for another key", () => {
    const { result } = renderHook(() => useInventory());
    const replacement: InventoryState = {
      products: [{ id: "p9", name: "Jugo", category: "Bebidas", stock: 1, price: 30 }],
      orders: [],
    };

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "another-app/inventory:v1",
          newValue: JSON.stringify(replacement),
        }),
      );
    });

    expect(result.current.inventory).toEqual({ products: [], orders: [] });
  });
});
