import { createEmptyInventory, inventorySchema, type InventoryState } from "@models";

export const STORAGE_KEY = "dashboard-app/inventory:v1";

export const parseInventory = (raw: string): InventoryState | null => {
  try {
    const parsed: unknown = JSON.parse(raw);
    const result = inventorySchema.safeParse(parsed);

    return result.success ? result.data : null;
  } catch {
    return null;
  }
};

export const loadInventory = (): InventoryState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return createEmptyInventory();

    return parseInventory(raw) ?? createEmptyInventory();
  } catch {
    return createEmptyInventory();
  }
};

export const saveInventory = (state: InventoryState): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    return true;
  } catch {
    return false;
  }
};
