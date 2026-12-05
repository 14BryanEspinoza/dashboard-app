import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { ToastProvider } from "./ToastProvider";
import { useToast, type ToastInput } from "./toastContext";

const ShowButton = ({ input }: { input: ToastInput }) => {
  const { showToast } = useToast();

  return (
    <button type="button" onClick={() => showToast(input)}>
      Mostrar
    </button>
  );
};

const renderToast = (input: ToastInput) =>
  render(
    <ToastProvider>
      <ShowButton input={input} />
    </ToastProvider>,
  );

beforeEach(() => {
  if (typeof crypto.randomUUID !== "function") {
    Object.defineProperty(crypto, "randomUUID", {
      configurable: true,
      value: () => "00000000-0000-4000-8000-000000000000",
    });
  }
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const NestedAction = () => {
  const { showToast } = useToast();

  return (
    <button
      type="button"
      onClick={() =>
        showToast({
          message: "Producto eliminado.",
          action: {
            label: "Deshacer",
            onAction: () => showToast({ message: "Ya no se puede deshacer." }),
          },
        })
      }
    >
      Mostrar
    </button>
  );
};

describe("ToastProvider", () => {
  it("renders the toast message", () => {
    renderToast({ message: "Guardado" });

    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));

    expect(screen.getByText("Guardado")).toBeInTheDocument();
  });

  it("runs the action and dismisses the toast", () => {
    const onAction = vi.fn();

    renderToast({ message: "Producto eliminado.", action: { label: "Deshacer", onAction } });

    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));
    fireEvent.click(screen.getByRole("button", { name: "Deshacer" }));

    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Producto eliminado.")).not.toBeInTheDocument();
  });

  it("exposes an alert role for errors", () => {
    renderToast({ message: "No se pudo importar.", kind: "error" });

    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo importar.");
  });

  it("auto-dismisses after the duration", () => {
    vi.useFakeTimers();
    renderToast({ message: "Temporal", duration: 1000 });

    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));

    expect(screen.getByText("Temporal")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.queryByText("Temporal")).not.toBeInTheDocument();
  });

  it("pauses auto-dismiss while hovered", () => {
    vi.useFakeTimers();
    renderToast({ message: "Pausable", duration: 1000 });

    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));
    fireEvent.mouseEnter(screen.getByRole("status"));

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByText("Pausable")).toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByRole("status"));

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.queryByText("Pausable")).not.toBeInTheDocument();
  });

  it("keeps a toast raised inside the action", () => {
    render(
      <ToastProvider>
        <NestedAction />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));
    fireEvent.click(screen.getByRole("button", { name: "Deshacer" }));

    expect(screen.queryByText("Producto eliminado.")).not.toBeInTheDocument();
    expect(screen.getByText("Ya no se puede deshacer.")).toBeInTheDocument();
  });
});
