import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { InventoryState } from "@models";
import { encodeInventory, STORAGE_KEY } from "@utils/storage";
import App from "@/App";

vi.mock("react-chartjs-2", () => ({
  Bar: () => null,
  Doughnut: () => null,
}));

const emptyState = (): InventoryState => ({ products: [], orders: [] });

const renderApp = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("WelcomeScreen", () => {
  it("shows the gate on empty storage and enters the app from Empezar vacío", async () => {
    renderApp();

    expect(
      screen.getByRole("heading", { name: "Bienvenido a DashboardApp", level: 1 }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Empezar vacío" }));

    expect(
      await screen.findByRole("heading", { name: "Bienvenido de nuevo", level: 1 }),
    ).toBeInTheDocument();
  });

  it("skips the gate when a valid state is stored", async () => {
    localStorage.setItem(STORAGE_KEY, encodeInventory(emptyState()));

    renderApp();

    expect(
      await screen.findByRole("heading", { name: "Bienvenido de nuevo", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Bienvenido a DashboardApp" }),
    ).not.toBeInTheDocument();
  });

  it("shows the recovery notice for a corrupt payload", () => {
    localStorage.setItem(STORAGE_KEY, "{not-json");

    renderApp();

    expect(
      screen.getByRole("heading", { name: "Bienvenido a DashboardApp", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("No pudimos leer los datos guardados en este navegador."),
    ).toBeInTheDocument();
  });
});
