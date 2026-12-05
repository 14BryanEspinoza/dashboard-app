import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { InventoryState } from "@models";
import {
  clearStoredInventory,
  decodeInventory,
  encodeInventory,
  loadInventory,
  parseInventory,
  saveInventory,
  STORAGE_KEY,
  STORAGE_VERSION,
} from "@utils/storage";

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
  it("exposes the versioned key and version", () => {
    expect(STORAGE_KEY).toBe("dashboard-app/inventory:v1");
    expect(STORAGE_VERSION).toBe(1);
  });

  it("round-trips a versioned inventory document", () => {
    const state = sampleState();

    expect(saveInventory(state)).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")).toEqual({
      version: 1,
      state,
    });
    expect(loadInventory()).toEqual({ status: "ok", state });
  });

  it("encodes and decodes a versioned document", () => {
    const state = sampleState();
    const raw = encodeInventory(state);

    expect(JSON.parse(raw)).toEqual({ version: 1, state });
    expect(decodeInventory(raw)).toEqual({ ok: true, state });
  });

  it("migrates a legacy raw state on read", () => {
    const state = sampleState();
    const raw = JSON.stringify(state);

    localStorage.setItem(STORAGE_KEY, raw);

    expect(decodeInventory(raw)).toEqual({ ok: true, state });
    expect(loadInventory()).toEqual({ status: "ok", state });
  });

  it("returns empty when the key is absent", () => {
    expect(loadInventory()).toEqual({ status: "empty" });
  });

  it("reports corrupt data for invalid JSON", () => {
    localStorage.setItem(STORAGE_KEY, "{not-json");

    expect(loadInventory()).toEqual({ status: "corrupt" });
  });

  it("rejects an unknown version", () => {
    const raw = JSON.stringify({ version: 2, state: sampleState() });

    expect(decodeInventory(raw)).toEqual({ ok: false, reason: "invalid-payload" });

    localStorage.setItem(STORAGE_KEY, raw);

    expect(loadInventory()).toEqual({ status: "corrupt" });
  });

  it("rejects schema-invalid data", () => {
    const raw = JSON.stringify({
      version: 1,
      state: {
        products: [{ id: "p1", name: "Café", category: "Bebidas", stock: -1, price: 50 }],
        orders: [],
      },
    });

    expect(decodeInventory(raw)).toEqual({ ok: false, reason: "invalid-payload" });

    localStorage.setItem(STORAGE_KEY, raw);

    expect(loadInventory()).toEqual({ status: "corrupt" });
  });

  it("returns unavailable when reading from localStorage fails", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("access denied");
    });

    expect(loadInventory()).toEqual({ status: "unavailable" });
  });

  it("returns false when writing to localStorage fails", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });

    expect(saveInventory(sampleState())).toBe(false);
  });

  it("clears the stored key and swallows removal errors", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(sampleState()));

    clearStoredInventory();

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("access denied");
    });

    expect(() => clearStoredInventory()).not.toThrow();
  });

  it("keeps the parseInventory compatibility wrapper", () => {
    const state = sampleState();

    expect(parseInventory(encodeInventory(state))).toEqual(state);
    expect(parseInventory(JSON.stringify(state))).toEqual(state);
    expect(parseInventory("[]")).toBeNull();
    expect(parseInventory("not-json")).toBeNull();
  });
});
