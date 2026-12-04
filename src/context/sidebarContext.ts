import { createContext, useContext } from "react";

export interface SidebarContextValue {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
}

export const SidebarContext = createContext<SidebarContextValue | null>(null);

export const useSidebar = (): SidebarContextValue => {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error("useSidebar must be used within an AppShell");
  }

  return context;
};
