import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import type { InventoryState } from "@models";
import { InventoryProvider, ThemeProvider, ToastProvider } from "@context";
import { AppShell } from "@components/Organisms/AppShell";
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

const storedStock = (): number => {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as {
    state: InventoryState;
  };

  return stored.state.products[0].stock;
};

const renderSection = () =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <InventoryProvider>
            <AppShell>
              <OrderSection />
            </AppShell>
          </InventoryProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );

const orderCards = () => screen.getAllByRole("article");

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

    expect(screen.getByText("No hay órdenes registradas.")).toBeInTheDocument();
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

    const cards = orderCards();

    expect(cards[0]).toHaveTextContent("Luis");
    expect(cards[0]).toHaveTextContent("Café antiguo");
    expect(cards[1]).toHaveTextContent("Ana");
  });

  it("filters orders by client or product", () => {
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
          productName: "Té verde",
          quantity: 1,
          unitPrice: 50,
          createdAt: "2026-12-01T12:00:00.000Z",
        },
      ],
    });

    renderSection();

    fireEvent.change(screen.getByLabelText("Buscar por cliente o producto"), {
      target: { value: "luis" },
    });

    expect(orderCards()).toHaveLength(1);
    expect(orderCards()[0]).toHaveTextContent("Luis");

    fireEvent.change(screen.getByLabelText("Buscar por cliente o producto"), {
      target: { value: "inexistente" },
    });

    expect(screen.getByText("Ninguna orden coincide con la búsqueda.")).toBeInTheDocument();
  });

  it("sorts orders by total", () => {
    seed({
      products: [product],
      orders: [
        {
          id: "o1",
          client: "Chico",
          productId: "p1",
          productName: "Café",
          quantity: 1,
          unitPrice: 10,
          createdAt: "2026-11-01T12:00:00.000Z",
        },
        {
          id: "o2",
          client: "Grande",
          productId: "p1",
          productName: "Café",
          quantity: 3,
          unitPrice: 50,
          createdAt: "2026-12-01T12:00:00.000Z",
        },
      ],
    });

    renderSection();

    fireEvent.change(screen.getByLabelText("Ordenar por"), { target: { value: "lowest" } });

    expect(orderCards()[0]).toHaveTextContent("Chico");

    fireEvent.change(screen.getByLabelText("Ordenar por"), { target: { value: "highest" } });

    expect(orderCards()[0]).toHaveTextContent("Grande");
  });

  it("deletes immediately and restores the order and stock through undo", () => {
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

    const card = orderCards()[0];

    fireEvent.click(within(card).getByRole("button", { name: "Eliminar" }));

    expect(screen.queryByText("Ana")).not.toBeInTheDocument();
    expect(screen.getByText("No hay órdenes registradas.")).toBeInTheDocument();
    expect(screen.getByText("Orden eliminada.")).toBeInTheDocument();
    expect(storedStock()).toBe(10);

    fireEvent.click(screen.getByRole("button", { name: "Deshacer" }));

    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(storedStock()).toBe(8);
  });
});
