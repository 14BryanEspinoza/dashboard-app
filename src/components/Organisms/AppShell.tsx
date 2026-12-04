import { useState, type ReactNode } from "react";
import { SidebarContext } from "@context";
import { Sidebar } from "./Sidebar";

export const AppShell = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SidebarContext.Provider
      value={{
        isOpen,
        toggle: () => {
          setIsOpen((current) => !current);
        },
        close: () => {
          setIsOpen(false);
        },
      }}
    >
      <div className="min-h-dvh bg-bg text-text">
        <Sidebar />

        <main className="min-h-dvh bg-bg p-6 transition-all duration-500 lg:ml-[300px] lg:p-10">
          {children}
        </main>
      </div>
    </SidebarContext.Provider>
  );
};
