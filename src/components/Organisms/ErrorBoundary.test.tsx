import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ErrorBoundary } from "@components/Organisms/ErrorBoundary";

const Boom = () => {
  throw new Error("boom");
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ErrorBoundary", () => {
  it("renders its children when nothing fails", () => {
    render(
      <ErrorBoundary>
        <p>contenido</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText("contenido")).toBeInTheDocument();
  });

  it("shows the fallback with the error message instead of a blank screen", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("heading", { name: "Algo salió mal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Recargar la app" })).toBeInTheDocument();
    expect(screen.getByText("boom")).toBeInTheDocument();
  });
});
