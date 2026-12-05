import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { InventoryState } from "@models";
import { useInventory, type AddOrderResult } from "@hooks/useInventory";
import { decodeInventory, encodeInventory, STORAGE_KEY } from "@utils/storage";

const seededInventory = (): InventoryState => ({
  products: [{ id: "p1", name: "Café", category: "Bebidas", stock: 2, price: 50 }],
  orders: [],
});

const storedState = (): InventoryState => {
  const decoded = decodeInventory(localStorage.getItem(STORAGE_KEY) ?? "");

  if (!decoded.ok) throw new Error("Expected a stored inventory");

  return decoded.state;
};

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
  vi.restoreAllMocks();
});

describe("useInventory", () => {
  it("does not write on mount", () => {
    renderHook(() => useInventory());

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("persists after a mutation", () => {
    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.addProduct({ name: "Café", category: "Bebidas", stock: 4, price: 50 });
    });

    const saved = storedState();

    expect(saved.products).toHaveLength(1);
    expect(saved.products[0]).toMatchObject({ name: "Café", category: "Bebidas", stock: 4 });
    expect(result.current.persistenceError).toBeNull();
  });

  it("starts on the welcome gate when storage is empty", () => {
    const { result } = renderHook(() => useInventory());

    expect(result.current.gate).toBe("welcome");
    expect(result.current.storageAvailable).toBe(true);
  });

  it("starts ready when a valid inventory is stored", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(seededInventory()));

    const { result } = renderHook(() => useInventory());

    expect(result.current.gate).toBe("ready");
    expect(result.current.inventory).toEqual(seededInventory());
  });

  it("starts in recovery when the stored payload is corrupt", () => {
    localStorage.setItem(STORAGE_KEY, "{not-json");

    const { result } = renderHook(() => useInventory());

    expect(result.current.gate).toBe("recovery");
  });

  it("surfaces a persistence error and disables storage when writing fails", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.addProduct({ name: "Café", category: "Bebidas", stock: 4, price: 50 });
    });

    expect(result.current.persistenceError).toBe(
      "No pudimos guardar los cambios en este navegador. Los datos siguen disponibles solo en esta sesión.",
    );
    expect(result.current.storageAvailable).toBe(false);
    expect(result.current.inventory.products).toHaveLength(1);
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

  it("imports a legacy raw state and rejects garbage", () => {
    const { result } = renderHook(() => useInventory());
    let imported: { ok: true } | { ok: false; message: string } | undefined;

    act(() => {
      imported = result.current.importJson(JSON.stringify(seededInventory()));
    });

    expect(imported).toEqual({ ok: true });
    expect(result.current.inventory).toEqual(seededInventory());
    expect(result.current.gate).toBe("ready");

    act(() => {
      imported = result.current.importJson("not-json");
    });

    expect(imported).toEqual({
      ok: false,
      message: "El archivo no contiene un inventario válido.",
    });
    expect(result.current.inventory).toEqual(seededInventory());
  });

  it("startEmpty writes a versioned empty payload and opens the app", () => {
    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.startEmpty();
    });

    expect(result.current.gate).toBe("ready");
    expect(result.current.inventory).toEqual({ products: [], orders: [] });
    expect(storedState()).toEqual({ products: [], orders: [] });
  });

  it("clearAll removes the stored key and returns to the welcome gate", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(seededInventory()));

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.clearAll();
    });

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(result.current.gate).toBe("welcome");
    expect(result.current.inventory).toEqual({ products: [], orders: [] });
    expect(result.current.persistenceError).toBeNull();
  });

  it("replaces state on a storage event without saving", () => {
    const { result } = renderHook(() => useInventory());
    const replacement: InventoryState = {
      products: [{ id: "p9", name: "Jugo", category: "Bebidas", stock: 1, price: 30 }],
      orders: [],
    };

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: STORAGE_KEY,
          newValue: encodeInventory(replacement),
        }),
      );
    });

    expect(result.current.inventory).toEqual(replacement);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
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
          newValue: encodeInventory(replacement),
        }),
      );
    });

    expect(result.current.inventory).toEqual({ products: [], orders: [] });
  });
});
