import { render, screen } from "@testing-library/react";
import { expect, test } from "vite-plus/test";
import App from "@/App";

test("renders the inventory heading", () => {
  render(<App />);

  expect(screen.getByRole("heading", { name: "Inventario" })).toBeInTheDocument();
});
