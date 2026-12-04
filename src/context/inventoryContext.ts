import { createContext, useContext } from "react";
import { useInventory } from "@hooks/useInventory";

export type InventoryContextValue = ReturnType<typeof useInventory>;

export const InventoryContext = createContext<InventoryContextValue | null>(null);

export const useInventoryContext = (): InventoryContextValue => {
  const context = useContext(InventoryContext);

  if (!context) {
    throw new Error("useInventoryContext must be used within an InventoryProvider");
  }

  return context;
};
