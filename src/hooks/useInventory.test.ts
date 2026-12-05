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

  it("restores a deleted product and its stored payload on undo", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(seededInventory()));

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.removeProduct("p1");
    });

    expect(result.current.inventory.products).toHaveLength(0);

    let undone = false;

    act(() => {
      undone = result.current.undoLastDelete();
    });

    expect(undone).toBe(true);
    expect(result.current.inventory).toEqual(seededInventory());
    expect(storedState()).toEqual(seededInventory());
  });

  it("restores the order and the reserved stock on undo", () => {
    const original: InventoryState = {
      products: [{ id: "p1", name: "Café", category: "Bebidas", stock: 8, price: 50 }],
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
    };

    localStorage.setItem(STORAGE_KEY, encodeInventory(original));

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.removeOrder("o1");
    });

    expect(result.current.inventory.orders).toHaveLength(0);
    expect(result.current.inventory.products[0].stock).toBe(10);

    let undone = false;

    act(() => {
      undone = result.current.undoLastDelete();
    });

    expect(undone).toBe(true);
    expect(result.current.inventory).toEqual(original);
    expect(storedState()).toEqual(original);
  });

  it("refuses undo after another mutation and keeps the item deleted", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(seededInventory()));

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.removeProduct("p1");
    });

    act(() => {
      result.current.addProduct({ name: "Té", category: "Bebidas", stock: 3, price: 30 });
    });

    let undone = true;

    act(() => {
      undone = result.current.undoLastDelete();
    });

    expect(undone).toBe(false);
    expect(result.current.inventory.products.map((product) => product.name)).toEqual(["Té"]);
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

  it("applies later changes on top of a cross-tab replacement", () => {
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

    act(() => {
      result.current.addProduct({ name: "Té", category: "Bebidas", stock: 3, price: 30 });
    });

    expect(result.current.inventory.products.map((product) => product.name)).toEqual([
      "Jugo",
      "Té",
    ]);
    expect(storedState().products.map((product) => product.name)).toEqual(["Jugo", "Té"]);
  });

  it("returns to the welcome gate when another tab clears storage", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(seededInventory()));

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.removeProduct("p1");
    });

    expect(result.current.gate).toBe("ready");

    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: null }));
    });

    expect(result.current.gate).toBe("welcome");
    expect(result.current.inventory).toEqual({ products: [], orders: [] });

    let undone = true;

    act(() => {
      undone = result.current.undoLastDelete();
    });

    expect(undone).toBe(false);
  });

  it("invalidates an open undo when another tab replaces the inventory", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(seededInventory()));

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.removeProduct("p1");
    });

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: STORAGE_KEY,
          newValue: encodeInventory(seededInventory()),
        }),
      );
    });

    let undone = true;

    act(() => {
      undone = result.current.undoLastDelete();
    });

    expect(undone).toBe(false);
    expect(result.current.inventory).toEqual(seededInventory());
  });

  it("keeps deleted items deleted after clearing and starting empty", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(seededInventory()));

    const { result } = renderHook(() => useInventory());

    act(() => {
      result.current.removeProduct("p1");
      result.current.clearAll();
      result.current.startEmpty();
      result.current.addProduct({ name: "Té", category: "Bebidas", stock: 3, price: 30 });
    });

    expect(result.current.inventory.products.map((product) => product.name)).toEqual(["Té"]);
    expect(result.current.undoLastDelete()).toBe(false);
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
