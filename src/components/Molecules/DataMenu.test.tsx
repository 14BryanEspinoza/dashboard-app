import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { InventoryState } from "@models";
import { InventoryProvider, ThemeProvider, ToastProvider } from "@context";
import { DataMenu } from "@components/Molecules/DataMenu";
import { encodeInventory, STORAGE_KEY } from "@utils/storage";

const seededState = (): InventoryState => ({
  products: [{ id: "p1", name: "Café", category: "Bebidas", stock: 5, price: 50 }],
  orders: [],
});

const storedState = (): InventoryState => {
  const payload = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as {
    state: InventoryState;
  } | null;

  if (!payload) throw new Error("Expected a stored inventory");

  return payload.state;
};

const renderMenu = () =>
  render(
    <ThemeProvider>
      <ToastProvider>
        <InventoryProvider>
          <DataMenu />
        </InventoryProvider>
      </ToastProvider>
    </ThemeProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, encodeInventory(seededState()));

  if (typeof crypto.randomUUID !== "function") {
    Object.defineProperty(crypto, "randomUUID", {
      configurable: true,
      value: () => "00000000-0000-4000-8000-000000000000",
    });
  }
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("DataMenu", () => {
  it("opens the data dialog", () => {
    renderMenu();

    fireEvent.click(screen.getByRole("button", { name: "Datos" }));

    expect(screen.getByRole("dialog", { name: "Datos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exportar JSON" })).toBeInTheDocument();
  });

  it("rejects an invalid import with a message", async () => {
    renderMenu();

    fireEvent.click(screen.getByRole("button", { name: "Datos" }));

    const input = screen.getByLabelText("Archivo JSON de inventario") as HTMLInputElement;
    const file = new File(["not-json"], "inventario.json", { type: "application/json" });

    fireEvent.change(input, { target: { files: [file] } });

    expect(
      await screen.findByText("El archivo no contiene un inventario válido."),
    ).toBeInTheDocument();
  });

  it("replaces the inventory when resetting demo data", () => {
    renderMenu();

    fireEvent.click(screen.getByRole("button", { name: "Datos" }));
    fireEvent.click(screen.getByRole("button", { name: "Reiniciar datos demo" }));

    expect(storedState().products).toHaveLength(8);
    expect(screen.getByText("Datos de ejemplo restaurados.")).toBeInTheDocument();
  });

  it("exports orders and products as CSV downloads", () => {
    const withOrder: InventoryState = {
      products: seededState().products,
      orders: [
        {
          id: "o1",
          client: "Ana",
          productId: "p1",
          productName: "Café",
          quantity: 2,
          unitPrice: 50,
          createdAt: "2026-12-01T12:00:00.000Z",
        },
      ],
    };

    localStorage.setItem(STORAGE_KEY, encodeInventory(withOrder));

    const createObjectURL = vi.fn(() => "blob:dashboard");
    const revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });

    renderMenu();

    fireEvent.click(screen.getByRole("button", { name: "Datos" }));
    fireEvent.click(screen.getByRole("button", { name: "Exportar órdenes (CSV)" }));

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Órdenes exportadas en CSV.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Exportar productos (CSV)" }));

    expect(clickSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Productos exportados en CSV.")).toBeInTheDocument();

    clickSpy.mockRestore();
  });

  it("focuses inside the dialog when opened", () => {
    renderMenu();

    fireEvent.click(screen.getByRole("button", { name: "Datos" }));

    expect(screen.getByRole("button", { name: "Cerrar" })).toHaveFocus();
  });

  it("closes with Escape and returns focus to the trigger", () => {
    renderMenu();

    const trigger = screen.getByRole("button", { name: "Datos" });

    trigger.focus();
    fireEvent.click(trigger);

    expect(screen.getByRole("dialog", { name: "Datos" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
