import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test } from "vite-plus/test";
import type { InventoryState } from "@models";
import { encodeInventory, STORAGE_KEY } from "@utils/storage";
import App from "@/App";

const emptyState = (): InventoryState => ({ products: [], orders: [] });

const setDesktopViewport = (matches: boolean) => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
};

const renderAtInventory = () =>
  render(
    <MemoryRouter initialEntries={["/inventario"]}>
      <App />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.setItem(STORAGE_KEY, encodeInventory(emptyState()));
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  Reflect.deleteProperty(window, "matchMedia");
});

test("keeps the closed mobile drawer inert until it opens", async () => {
  setDesktopViewport(false);

  renderAtInventory();

  const aside = await screen.findByRole("navigation", { name: "Navegación principal" });
  const toggle = screen.getByRole("button", { name: "Abrir menú de navegación" });

  expect(aside).toHaveAttribute("inert");

  fireEvent.click(toggle);

  expect(aside).not.toHaveAttribute("inert");

  fireEvent.keyDown(document, { key: "Escape" });

  expect(aside).toHaveAttribute("inert");
});

test("never marks the drawer inert on desktop", async () => {
  setDesktopViewport(true);

  renderAtInventory();

  const aside = await screen.findByRole("navigation", { name: "Navegación principal" });

  expect(aside).not.toHaveAttribute("inert");
});
