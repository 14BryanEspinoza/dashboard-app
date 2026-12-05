import { useState, type ReactNode } from "react";
import { SidebarContext, useInventoryContext } from "@context";
import { Sidebar } from "./Sidebar";

const STORAGE_UNAVAILABLE_MESSAGE =
  "Este navegador no permite guardar datos; la app funcionará solo en esta sesión.";

export const AppShell = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dismissedMessage, setDismissedMessage] = useState<string | null>(null);
  const { persistenceError, storageAvailable } = useInventoryContext();

  const bannerMessage = persistenceError ?? (storageAvailable ? null : STORAGE_UNAVAILABLE_MESSAGE);
  const isBannerVisible = bannerMessage !== null && bannerMessage !== dismissedMessage;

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
          {isBannerVisible && (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-danger/40 bg-danger/10 p-4 text-sm text-danger"
            >
              <p>{bannerMessage}</p>

              <button
                type="button"
                onClick={() => setDismissedMessage(bannerMessage)}
                aria-label="Descartar aviso"
                className="cursor-pointer text-lg leading-none text-danger"
              >
                ×
              </button>
            </div>
          )}

          {children}
        </main>
      </div>
    </SidebarContext.Provider>
  );
};
