import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import type { InventoryState } from "@models";
import { InventoryProvider, ThemeProvider, ToastProvider } from "@context";
import { AppShell } from "@components/Organisms/AppShell";
import { ClientsSection } from "@components/Organisms/ClientsSection";
import { encodeInventory, STORAGE_KEY } from "@utils/storage";
import { formatCurrency } from "@utils";
import App from "@/App";

const product = { id: "p1", name: "Café", category: "Bebidas", stock: 8, price: 50 };

const state: InventoryState = {
  products: [product],
  orders: [
    {
      id: "o1",
      client: "Ana",
      productId: "p1",
      productName: "Café",
      quantity: 1,
      unitPrice: 100,
      createdAt: "2026-11-10T12:00:00.000Z",
    },
    {
      id: "o2",
      client: "Ana",
      productId: "p1",
      productName: "Café",
      quantity: 2,
      unitPrice: 50,
      createdAt: "2026-12-10T12:00:00.000Z",
    },
    {
      id: "o3",
      client: "Luis",
      productId: "p1",
      productName: "Café",
      quantity: 1,
      unitPrice: 300,
      createdAt: "2026-10-01T12:00:00.000Z",
    },
  ],
};

const renderSection = () =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <InventoryProvider>
            <AppShell>
              <ClientsSection />
            </AppShell>
          </InventoryProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, encodeInventory(state));
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("ClientsSection", () => {
  it("aggregates clients from orders, highest revenue first", () => {
    renderSection();

    const rows = screen.getAllByRole("row").slice(1);

    expect(rows[0]).toHaveTextContent("Luis");
    expect(rows[0]).toHaveTextContent(formatCurrency(300));
    expect(rows[1]).toHaveTextContent("Ana");
    expect(rows[1]).toHaveTextContent(formatCurrency(200));
    expect(within(rows[1]).getByText("2")).toBeInTheDocument();
  });

  it("filters clients by name", () => {
    renderSection();

    fireEvent.change(screen.getByLabelText("Buscar cliente"), { target: { value: "luis" } });

    const rows = screen.getAllByRole("row").slice(1);

    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("Luis");
  });

  it("is reachable from the /clientes route and the navigation", async () => {
    render(
      <MemoryRouter initialEntries={["/clientes"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Clientes" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clientes" })).toBeInTheDocument();
  });

  it("shows the empty state without orders", () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory({ products: [product], orders: [] }));

    renderSection();

    expect(
      screen.getByText("Todavía no hay clientes: aparecen cuando registrás una orden."),
    ).toBeInTheDocument();
  });
});
