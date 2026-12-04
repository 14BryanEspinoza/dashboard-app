import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, test, vi } from "vite-plus/test";
import App from "@/App";

vi.mock("react-chartjs-2", () => ({
  Bar: () => null,
  Doughnut: () => null,
}));

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("renders the dashboard at the root route", async () => {
  renderAt("/");

  expect(
    await screen.findByRole("heading", { name: "Bienvenido de nuevo", level: 1 }),
  ).toBeInTheDocument();
});

test("renders the inventory screen", async () => {
  renderAt("/inventario");

  expect(await screen.findByRole("heading", { name: "Inventario" })).toBeInTheDocument();
});

test("renders the orders screen", async () => {
  renderAt("/ordenes");

  expect(await screen.findByRole("heading", { name: "Órdenes de Venta" })).toBeInTheDocument();
});

test("redirects unknown paths to the dashboard", async () => {
  renderAt("/ruta-inexistente");

  expect(
    await screen.findByRole("heading", { name: "Bienvenido de nuevo", level: 1 }),
  ).toBeInTheDocument();
});
