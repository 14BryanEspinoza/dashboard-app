import type { ReactNode } from "react";
import { useInventory } from "@hooks/useInventory";
import { InventoryContext } from "./inventoryContext";

export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const inventory = useInventory();

  return <InventoryContext.Provider value={inventory}>{children}</InventoryContext.Provider>;
};
