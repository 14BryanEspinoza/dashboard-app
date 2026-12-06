import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import type { InventoryState } from "@models";
import { InventoryProvider, ThemeProvider, ToastProvider } from "@context";
import { AppShell } from "@components/Organisms/AppShell";
import { InventorySection } from "@components/Organisms/InventorySection";
import { encodeInventory, STORAGE_KEY } from "@utils/storage";

const seededState = (): InventoryState => ({
  products: [{ id: "p1", name: "Café", category: "Bebidas", stock: 5, price: 50 }],
  orders: [],
});

const storedState = (): InventoryState => {
  const decoded = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as {
    state: InventoryState;
  } | null;

  if (!decoded) throw new Error("Expected a stored inventory");

  return decoded.state;
};

const renderSection = () =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <InventoryProvider>
            <AppShell>
              <InventorySection />
            </AppShell>
          </InventoryProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>,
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

describe("InventorySection", () => {
  it("filters by category and sorts by stock", () => {
    const state: InventoryState = {
      products: [
        { id: "p1", name: "Café", category: "Bebidas", stock: 10, price: 50 },
        { id: "p2", name: "Té", category: "Bebidas", stock: 3, price: 20 },
        { id: "p3", name: "Arroz", category: "Granos", stock: 7, price: 30 },
      ],
      orders: [],
    };

    localStorage.setItem(STORAGE_KEY, encodeInventory(state));
    renderSection();

    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "Granos" } });

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("Arroz")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Ordenar por"), { target: { value: "stock-desc" } });

    expect(screen.getAllByRole("article").map((card) => card.textContent)).toEqual([
      expect.stringContaining("Café"),
      expect.stringContaining("Arroz"),
      expect.stringContaining("Té"),
    ]);
  });

  it("deletes a product and restores it through the undo toast", () => {
    renderSection();

    const card = screen.getByRole("article");

    fireEvent.click(within(card).getByRole("button", { name: "Eliminar" }));

    expect(screen.queryByText("Café")).not.toBeInTheDocument();
    expect(screen.getByText("Producto eliminado.")).toBeInTheDocument();
    expect(storedState().products).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Deshacer" }));

    expect(screen.getByText("Café")).toBeInTheDocument();
    expect(storedState()).toEqual(seededState());
  });
});
