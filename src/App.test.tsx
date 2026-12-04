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

test("renders the dashboard at the root route", () => {
  renderAt("/");

  expect(screen.getByRole("heading", { name: "Panel", level: 1 })).toBeInTheDocument();
});

test("renders the inventory screen", () => {
  renderAt("/inventario");

  expect(screen.getByRole("heading", { name: "Inventario" })).toBeInTheDocument();
});

test("renders the orders screen", () => {
  renderAt("/ordenes");

  expect(screen.getByRole("heading", { name: "Órdenes" })).toBeInTheDocument();
});

test("redirects unknown paths to the dashboard", () => {
  renderAt("/ruta-inexistente");

  expect(screen.getByRole("heading", { name: "Panel", level: 1 })).toBeInTheDocument();
});
