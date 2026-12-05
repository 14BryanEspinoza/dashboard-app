import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { useFocusTrap } from "./useFocusTrap";

interface HarnessProps {
  active: boolean;
  onClose: () => void;
}

const Harness = ({ active, onClose }: HarnessProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useFocusTrap({ active, containerRef, onClose });

  return (
    <div>
      <button type="button">Fuera</button>

      <div ref={containerRef}>
        <button type="button">Primero</button>
        <button type="button">Último</button>
      </div>
    </div>
  );
};

afterEach(() => {
  cleanup();
});

describe("useFocusTrap", () => {
  it("focuses the first element and restores focus when deactivated", () => {
    const onClose = vi.fn();
    const { rerender } = render(<Harness active={false} onClose={onClose} />);
    const outside = screen.getByRole("button", { name: "Fuera" });

    outside.focus();
    rerender(<Harness active onClose={onClose} />);

    expect(screen.getByRole("button", { name: "Primero" })).toHaveFocus();

    rerender(<Harness active={false} onClose={onClose} />);

    expect(outside).toHaveFocus();
  });

  it("wraps Tab from the last element to the first and back", () => {
    const onClose = vi.fn();

    render(<Harness active onClose={onClose} />);

    const first = screen.getByRole("button", { name: "Primero" });
    const last = screen.getByRole("button", { name: "Último" });

    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
  });

  it("recovers focus when it falls outside the container", () => {
    const onClose = vi.fn();

    render(<Harness active onClose={onClose} />);

    const outside = screen.getByRole("button", { name: "Fuera" });
    const first = screen.getByRole("button", { name: "Primero" });
    const last = screen.getByRole("button", { name: "Último" });

    outside.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();

    outside.focus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
  });

  it("calls onClose on Escape", () => {
    const onClose = vi.fn();

    render(<Harness active onClose={onClose} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
