import { useEffect, useReducer, useState } from "react";
import {
  createDemoInventory,
  createEmptyInventory,
  type InventoryState,
  type NewOrderInput,
  type NewProductInput,
  type OrderId,
  type ProductId,
} from "@models";
import {
  inventoryReducer,
  type InventoryAction,
  type ProductUpdateInput,
} from "@reducers/inventoryReducer";
import {
  clearStoredInventory,
  decodeInventory,
  encodeInventory,
  loadInventory,
  saveInventory,
  STORAGE_KEY,
  type InventoryLoadResult,
} from "@utils/storage";

export type AddOrderResult =
  | { ok: true }
  | { ok: false; reason: "product-not-found" | "insufficient-stock" };

export type InventoryGate = "welcome" | "recovery" | "ready";

const SAVE_ERROR =
  "No pudimos guardar los cambios en este navegador. Los datos siguen disponibles solo en esta sesión.";

const gateFromLoad = (load: InventoryLoadResult): InventoryGate => {
  if (load.status === "ok") return "ready";
  if (load.status === "corrupt") return "recovery";

  return "welcome";
};

const initialStateFromLoad = (load: InventoryLoadResult): InventoryState =>
  load.status === "ok" ? load.state : createEmptyInventory();

export const useInventory = () => {
  const [initialLoad] = useState(loadInventory);
  const [inventory, dispatch] = useReducer(inventoryReducer, initialLoad, initialStateFromLoad);
  const [gate, setGate] = useState<InventoryGate>(() => gateFromLoad(initialLoad));
  const [storageAvailable, setStorageAvailable] = useState(initialLoad.status !== "unavailable");
  const [persistenceError, setPersistenceError] = useState<string | null>(null);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;

      const decoded = decodeInventory(event.newValue);

      if (!decoded.ok) return;

      dispatch({ type: "inventory/replace", state: decoded.state });
    };

    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const commit = (action: InventoryAction) => {
    const next = inventoryReducer(inventory, action);

    if (next === inventory) return;

    dispatch(action);

    const saved = saveInventory(next);

    setPersistenceError(saved ? null : SAVE_ERROR);
    setStorageAvailable(saved);
  };

  const addProduct = (input: NewProductInput) => {
    commit({
      type: "product/add",
      product: { id: crypto.randomUUID(), ...input },
    });
  };

  const restockProduct = (productId: ProductId, quantity: number) => {
    commit({ type: "product/restock", productId, quantity });
  };

  const updateProduct = (productId: ProductId, input: ProductUpdateInput) => {
    commit({ type: "product/update", productId, input });
  };

  const removeProduct = (productId: ProductId) => {
    commit({ type: "product/remove", productId });
  };

  const addOrder = (input: NewOrderInput): AddOrderResult => {
    const product = inventory.products.find((candidate) => candidate.id === input.productId);

    if (!product) return { ok: false, reason: "product-not-found" };
    if (product.stock < input.quantity) return { ok: false, reason: "insufficient-stock" };

    commit({
      type: "order/add",
      order: {
        id: crypto.randomUUID(),
        client: input.client,
        productId: product.id,
        productName: product.name,
        quantity: input.quantity,
        unitPrice: product.price,
        createdAt: new Date().toISOString(),
      },
    });

    return { ok: true };
  };

  const removeOrder = (orderId: OrderId) => {
    commit({ type: "order/remove", orderId });
  };

  const startWithDemo = () => {
    commit({ type: "inventory/replace", state: createDemoInventory(new Date()) });
    setGate("ready");
  };

  const startEmpty = () => {
    commit({ type: "inventory/replace", state: createEmptyInventory() });
    setGate("ready");
  };

  const resetDemo = () => {
    commit({ type: "inventory/replace", state: createDemoInventory(new Date()) });
    setGate("ready");
  };

  const clearAll = () => {
    dispatch({ type: "inventory/replace", state: createEmptyInventory() });
    clearStoredInventory();
    setGate("welcome");
    setPersistenceError(null);
    setStorageAvailable(initialLoad.status !== "unavailable");
  };

  const exportJson = (): string => encodeInventory(inventory);

  const importJson = (raw: string): { ok: true } | { ok: false; message: string } => {
    const decoded = decodeInventory(raw);

    if (!decoded.ok) {
      return { ok: false, message: "El archivo no contiene un inventario válido." };
    }

    commit({ type: "inventory/replace", state: decoded.state });
    setGate("ready");

    return { ok: true };
  };

  return {
    inventory,
    gate,
    storageAvailable,
    persistenceError,
    addProduct,
    restockProduct,
    updateProduct,
    removeProduct,
    addOrder,
    removeOrder,
    startWithDemo,
    startEmpty,
    resetDemo,
    clearAll,
    exportJson,
    importJson,
  };
};
