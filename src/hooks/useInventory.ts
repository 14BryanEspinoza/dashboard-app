import { useEffect, useReducer, useRef, useState } from "react";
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
  const [lastDelete, setLastDelete] = useState<{
    before: InventoryState;
    after: InventoryState;
  } | null>(null);
  const inventoryRef = useRef(inventory);
  const lastDeleteRef = useRef(lastDelete);

  useEffect(() => {
    inventoryRef.current = inventory;
  }, [inventory]);

  useEffect(() => {
    lastDeleteRef.current = lastDelete;
  }, [lastDelete]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea && event.storageArea !== localStorage) return;
      if (event.key !== STORAGE_KEY) return;

      if (event.newValue === null) {
        const empty = createEmptyInventory();

        inventoryRef.current = empty;
        setLastDelete(null);
        dispatch({ type: "inventory/replace", state: empty });
        setGate("welcome");
        return;
      }

      const decoded = decodeInventory(event.newValue);

      if (!decoded.ok) return;

      inventoryRef.current = decoded.state;
      setLastDelete(null);
      dispatch({ type: "inventory/replace", state: decoded.state });
      setGate("ready");
    };

    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const commit = (action: InventoryAction): InventoryState => {
    const current = inventoryRef.current;
    const next = inventoryReducer(current, action);

    if (next === current) return current;

    inventoryRef.current = next;
    dispatch({ type: "inventory/replace", state: next });

    const saved = saveInventory(next);

    setPersistenceError(saved ? null : SAVE_ERROR);
    setStorageAvailable(saved);

    return next;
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

  const removeAndTrack = (action: InventoryAction): boolean => {
    const before = inventoryRef.current;
    const after = commit(action);

    if (after === before) return false;

    setLastDelete({ before, after });

    return true;
  };

  const removeProduct = (productId: ProductId): boolean =>
    removeAndTrack({ type: "product/remove", productId });

  const addOrder = (input: NewOrderInput): AddOrderResult => {
    const current = inventoryRef.current;
    const product = current.products.find((candidate) => candidate.id === input.productId);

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

  const removeOrder = (orderId: OrderId): boolean =>
    removeAndTrack({ type: "order/remove", orderId });

  const undoLastDelete = (): boolean => {
    const snapshot = lastDeleteRef.current;

    if (!snapshot) return false;

    if (inventoryRef.current !== snapshot.after) {
      setLastDelete(null);
      return false;
    }

    commit({ type: "inventory/replace", state: snapshot.before });
    setLastDelete(null);

    return true;
  };

  const startWithDemo = () => {
    setLastDelete(null);
    commit({ type: "inventory/replace", state: createDemoInventory(new Date()) });
    setGate("ready");
  };

  const startEmpty = () => {
    setLastDelete(null);
    commit({ type: "inventory/replace", state: createEmptyInventory() });
    setGate("ready");
  };

  const resetDemo = () => {
    setLastDelete(null);
    commit({ type: "inventory/replace", state: createDemoInventory(new Date()) });
    setGate("ready");
  };

  const clearAll = () => {
    const empty = createEmptyInventory();

    inventoryRef.current = empty;
    setLastDelete(null);
    dispatch({ type: "inventory/replace", state: empty });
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

    setLastDelete(null);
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
    undoLastDelete,
    startWithDemo,
    startEmpty,
    resetDemo,
    clearAll,
    exportJson,
    importJson,
  };
};
