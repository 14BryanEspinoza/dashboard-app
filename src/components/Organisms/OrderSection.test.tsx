import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import type { InventoryState } from "@models";
import { InventoryProvider } from "@context";
import { OrderSection } from "@components/Organisms/OrderSection";
import { STORAGE_KEY } from "@utils/storage";

const product = {
  id: "p1",
  name: "Café",
  category: "Bebidas",
  stock: 8,
  price: 50,
};

const seed = (state: InventoryState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const renderSection = () =>
  render(
    <MemoryRouter>
      <InventoryProvider>
        <OrderSection />
      </InventoryProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("OrderSection", () => {
  it("shows the empty state when there are no orders", () => {
    seed({ products: [product], orders: [] });

    renderSection();

    expect(screen.getByText("Todavía no hay órdenes registradas.")).toBeInTheDocument();
  });

  it("renders the newest order first using the name snapshot", () => {
    seed({
      products: [product],
      orders: [
        {
          id: "o1",
          client: "Ana",
          productId: "p1",
          productName: "Café",
          quantity: 1,
          unitPrice: 50,
          createdAt: "2026-11-01T12:00:00.000Z",
        },
        {
          id: "o2",
          client: "Luis",
          productId: "p1",
          productName: "Café antiguo",
          quantity: 2,
          unitPrice: 50,
          createdAt: "2026-12-01T12:00:00.000Z",
        },
      ],
    });

    renderSection();

    const rows = screen.getAllByRole("row").slice(1);

    expect(rows[0]).toHaveTextContent("Luis");
    expect(rows[0]).toHaveTextContent("Café antiguo");
    expect(rows[1]).toHaveTextContent("Ana");
  });

  it("confirms the deletion and restores the reserved stock", () => {
    seed({
      products: [product],
      orders: [
        {
          id: "o1",
          client: "Ana",
          productId: "p1",
          productName: "Café",
          quantity: 2,
          unitPrice: 50,
          createdAt: "2026-11-15T12:00:00.000Z",
        },
      ],
    });

    renderSection();

    expect(screen.getByRole("option", { name: "Café (8 disponibles)" })).toBeInTheDocument();

    const row = screen.getAllByRole("row")[1];

    fireEvent.click(within(row).getByRole("button", { name: "Eliminar" }));

    expect(within(row).getByText("¿Eliminar esta orden? El stock se repone.")).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: "Cancelar" })).toBeInTheDocument();

    fireEvent.click(within(row).getByRole("button", { name: "Eliminar" }));

    expect(screen.queryByText("Ana")).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Café (10 disponibles)" })).toBeInTheDocument();
  });
});
