import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@components/Atoms";
import { ToastContext, type ToastAction, type ToastInput, type ToastKind } from "./toastContext";

interface ToastState {
  id: string;
  message: string;
  kind: ToastKind;
  action?: ToastAction;
  duration: number;
}

const DEFAULT_DURATION = 4500;

const viewportClass =
  "fixed bottom-6 right-6 z-50 w-full max-w-sm rounded-2xl border border-glass-border bg-glass p-4 shadow-lg backdrop-blur-md";

const kindClass: Record<ToastKind, string> = {
  success: "text-success",
  error: "text-danger",
  info: "text-text",
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!toast || isPaused) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, toast.duration);

    return () => clearTimeout(timer);
  }, [toast, isPaused]);

  const showToast = (input: ToastInput) => {
    setIsPaused(false);
    setToast({
      id: crypto.randomUUID(),
      message: input.message,
      kind: input.kind ?? "info",
      action: input.action,
      duration: input.duration ?? DEFAULT_DURATION,
    });
  };

  const dismissToast = () => {
    setToast(null);
  };

  const handleAction = () => {
    if (!toast) return;

    const action = toast.action;

    action?.onAction();

    setToast((current) => (current?.id === toast.id ? null : current));
  };

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {toast && (
        <div
          className={viewportClass}
          role={toast.kind === "error" ? "alert" : "status"}
          aria-live={toast.kind === "error" ? "assertive" : "polite"}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div className="flex items-start gap-3">
            <p className={`flex-1 text-sm ${kindClass[toast.kind]}`}>{toast.message}</p>

            <button
              type="button"
              onClick={dismissToast}
              aria-label="Cerrar notificación"
              className="cursor-pointer text-lg leading-none text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              ×
            </button>
          </div>

          {toast.action && (
            <div className="mt-3 flex justify-end">
              <Button variant="secondary" className="px-2 py-1 text-xs" onClick={handleAction}>
                {toast.action.label}
              </Button>
            </div>
          )}
        </div>
      )}
    </ToastContext.Provider>
  );
};
