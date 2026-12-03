import { useEffect, useReducer, useRef, useState } from "react";
import type { NewProductInput, OrderId, ProductId } from "@models";
import { inventoryReducer, type ProductUpdateInput } from "@reducers/inventoryReducer";
import { loadInventory, parseInventory, saveInventory, STORAGE_KEY } from "@utils/storage";

export type AddOrderResult =
  | { ok: true }
  | { ok: false; reason: "product-not-found" | "insufficient-stock" };

export interface AddOrderInput {
  client: string;
  productId: ProductId;
  quantity: number;
}

export const useInventory = () => {
  const [initial] = useState(loadInventory);
  const [inventory, dispatch] = useReducer(inventoryReducer, initial);
  const lastSavedInventory = useRef(inventory);

  useEffect(() => {
    if (lastSavedInventory.current === inventory) return;

    lastSavedInventory.current = inventory;
    saveInventory(inventory);
  }, [inventory]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;

      const next = parseInventory(event.newValue);

      if (!next) return;

      lastSavedInventory.current = next;
      dispatch({ type: "inventory/replace", state: next });
    };

    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const addProduct = (input: NewProductInput) => {
    dispatch({
      type: "product/add",
      product: { id: crypto.randomUUID(), ...input },
    });
  };

  const restockProduct = (productId: ProductId, quantity: number) => {
    dispatch({ type: "product/restock", productId, quantity });
  };

  const updateProduct = (productId: ProductId, input: ProductUpdateInput) => {
    dispatch({ type: "product/update", productId, input });
  };

  const removeProduct = (productId: ProductId) => {
    dispatch({ type: "product/remove", productId });
  };

  const addOrder = (input: AddOrderInput): AddOrderResult => {
    const product = inventory.products.find((candidate) => candidate.id === input.productId);

    if (!product) return { ok: false, reason: "product-not-found" };
    if (product.stock < input.quantity) return { ok: false, reason: "insufficient-stock" };

    dispatch({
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
    dispatch({ type: "order/remove", orderId });
  };

  return {
    inventory,
    addProduct,
    restockProduct,
    updateProduct,
    removeProduct,
    addOrder,
    removeOrder,
  };
};
