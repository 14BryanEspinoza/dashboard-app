import {
  inventorySchema,
  persistedInventorySchema,
  type InventoryState,
  type PersistedInventory,
} from "@models";

export const STORAGE_KEY = "dashboard-app/inventory:v1";
export const STORAGE_VERSION = 1;

export type InventoryLoadResult =
  | { status: "empty" }
  | { status: "ok"; state: InventoryState }
  | { status: "corrupt" }
  | { status: "unavailable" };

export type InventoryDecodeResult =
  | { ok: true; state: InventoryState }
  | { ok: false; reason: "invalid-payload" };

export const decodeInventory = (raw: string): InventoryDecodeResult => {
  try {
    const parsed: unknown = JSON.parse(raw);
    const persisted = persistedInventorySchema.safeParse(parsed);

    if (persisted.success) {
      return { ok: true, state: persisted.data.state };
    }

    const legacy = inventorySchema.safeParse(parsed);

    if (legacy.success) {
      return { ok: true, state: legacy.data };
    }

    return { ok: false, reason: "invalid-payload" };
  } catch {
    return { ok: false, reason: "invalid-payload" };
  }
};

export const encodeInventory = (state: InventoryState): string => {
  const payload: PersistedInventory = { version: STORAGE_VERSION, state };

  return JSON.stringify(payload, null, 2);
};

export const parseInventory = (raw: string): InventoryState | null => {
  const decoded = decodeInventory(raw);

  return decoded.ok ? decoded.state : null;
};

export const loadInventory = (): InventoryLoadResult => {
  let raw: string | null;

  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { status: "unavailable" };
  }

  if (raw === null) return { status: "empty" };

  const decoded = decodeInventory(raw);

  return decoded.ok ? { status: "ok", state: decoded.state } : { status: "corrupt" };
};

export const saveInventory = (state: InventoryState): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, encodeInventory(state));

    return true;
  } catch {
    return false;
  }
};

export const clearStoredInventory = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable; clearing is best-effort.
  }
};
