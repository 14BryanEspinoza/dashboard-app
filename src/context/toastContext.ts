import { createContext, useContext } from "react";

export type ToastKind = "success" | "error" | "info";

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ToastInput {
  message: string;
  kind?: ToastKind;
  action?: ToastAction;
  duration?: number;
}

export interface ToastContextValue {
  showToast: (input: ToastInput) => void;
  dismissToast: () => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
};
