import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { InventoryState } from "@models";
import { InventoryProvider, ThemeProvider, ToastProvider } from "@context";
import { AppShell } from "@components/Organisms/AppShell";
import { DashboardSection } from "@components/Organisms/DashboardSection";
import { STORAGE_KEY } from "@utils/storage";
import { formatCurrency } from "@utils";

vi.mock("react-chartjs-2", () => ({
  Bar: () => null,
  Doughnut: () => null,
  Line: () => null,
}));

const now = new Date();
const currentMonth = new Date(now.getFullYear(), now.getMonth(), 10, 18).toISOString();
const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15, 18).toISOString();

const inventory = (): InventoryState => ({
  products: [
    { id: "p1", name: "Café", category: "Bebidas", stock: 8, price: 50 },
    { id: "p2", name: "Té", category: "Bebidas", stock: 2, price: 20 },
  ],
  orders: [
    {
      id: "o1",
      client: "Ana",
      productId: "p1",
      productName: "Café",
      quantity: 1,
      unitPrice: 200,
      createdAt: currentMonth,
    },
    {
      id: "o2",
      client: "Luis",
      productId: "p1",
      productName: "Café",
      quantity: 1,
      unitPrice: 100,
      createdAt: previousMonth,
    },
  ],
});

const renderDashboard = (state: InventoryState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

  return render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <InventoryProvider>
            <AppShell>
              <DashboardSection />
            </AppShell>
          </InventoryProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
};

const kpi = (label: string) => {
  const card = screen.getByText(label).closest("article");

  if (!card) throw new Error(`Missing KPI card: ${label}`);

  return card;
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("DashboardSection", () => {
  it("defaults the revenue range to three months and allows a full year", () => {
    renderDashboard(inventory());

    const select = screen.getByLabelText("Rango") as HTMLSelectElement;

    expect(select.value).toBe("3");
    expect(within(select).getByRole("option", { name: "Últimos 12 meses" })).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "12" } });

    expect(select.value).toBe("12");
  });

  it("renders the four KPIs from the current month", () => {
    renderDashboard(inventory());

    expect(kpi("Total Productos")).toHaveTextContent("2");
    expect(kpi("Stock Total")).toHaveTextContent("10");
    expect(kpi("Órdenes del Mes")).toHaveTextContent("1");
    expect(kpi("Ingresos del mes")).toHaveTextContent(formatCurrency(200));
  });

  it("shows the revenue trend against the previous month", () => {
    renderDashboard(inventory());

    expect(screen.getByText("100% vs. mes anterior")).toBeInTheDocument();
  });

  it("hides the trend when the previous month has no revenue", () => {
    const state = inventory();
    state.orders = state.orders.filter((order) => order.id === "o1");

    renderDashboard(state);

    expect(screen.queryByText(/vs\. mes anterior/)).not.toBeInTheDocument();
  });

  it("renders both charts with their titles", () => {
    renderDashboard(inventory());

    expect(screen.getByText("Productos con menor stock")).toBeInTheDocument();
    expect(screen.getByText("Productos por categoría")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Stock actual por producto/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Productos por categoría/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Ingresos mensuales/ })).toBeInTheDocument();
  });

  it("shows empty states instead of empty charts and activity", () => {
    renderDashboard({ products: [], orders: [] });

    expect(screen.getAllByText("Sin datos para mostrar.")).toHaveLength(2);
    expect(screen.getByText("No hay actividad reciente registrada.")).toBeInTheDocument();
  });
});
