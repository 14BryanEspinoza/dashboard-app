import { render, screen } from "@testing-library/react";
import { expect, test } from "vite-plus/test";
import App from "@/App";

test("renders the placeholder heading", () => {
  render(<App />);

  expect(screen.getByRole("heading", { name: "DashboardApp" })).toBeInTheDocument();
});
