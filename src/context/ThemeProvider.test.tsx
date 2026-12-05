import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { ThemeProvider } from "./ThemeProvider";
import { useTheme } from "./themeContext";

const THEME_KEY = "theme";

const ThemeConsumer = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button type="button" onClick={toggleTheme}>
        Alternar tema
      </button>
    </div>
  );
};

const originalMatchMedia = window.matchMedia;

const stubMatchMedia = (matches: boolean) => {
  const listeners: ((event: MediaQueryListEvent) => void)[] = [];

  window.matchMedia = vi.fn().mockReturnValue({
    matches,
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: vi.fn((_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.push(listener);
    }),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }) as unknown as typeof window.matchMedia;

  return listeners;
};

const renderProvider = () =>
  render(
    <ThemeProvider>
      <ThemeConsumer />
    </ThemeProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  vi.restoreAllMocks();

  if (originalMatchMedia) {
    window.matchMedia = originalMatchMedia;
  } else {
    Reflect.deleteProperty(window, "matchMedia");
  }
});

describe("ThemeProvider", () => {
  it("follows the system theme when there is no stored preference", () => {
    stubMatchMedia(true);

    renderProvider();

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("prefers a stored theme over the system theme", () => {
    localStorage.setItem(THEME_KEY, "light");
    stubMatchMedia(true);

    renderProvider();

    expect(screen.getByTestId("theme")).toHaveTextContent("light");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("updates the document attribute and localStorage when toggled", () => {
    stubMatchMedia(false);

    renderProvider();
    fireEvent.click(screen.getByRole("button", { name: "Alternar tema" }));

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
  });

  it("does not persist a theme on mount", () => {
    stubMatchMedia(true);

    renderProvider();

    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it("follows system changes while the user has not chosen a theme", () => {
    const listeners = stubMatchMedia(true);

    renderProvider();

    act(() => {
      listeners[0]({ matches: false } as MediaQueryListEvent);
    });

    expect(screen.getByTestId("theme")).toHaveTextContent("light");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("ignores system changes after an explicit choice", () => {
    const listeners = stubMatchMedia(false);

    renderProvider();
    fireEvent.click(screen.getByRole("button", { name: "Alternar tema" }));

    act(() => {
      listeners[0]({ matches: true } as MediaQueryListEvent);
    });

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
  });

  it("keeps the explicit choice when storage is blocked", () => {
    const listeners = stubMatchMedia(false);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    renderProvider();
    fireEvent.click(screen.getByRole("button", { name: "Alternar tema" }));

    act(() => {
      listeners[0]({ matches: false } as MediaQueryListEvent);
    });

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
  });

  it("does not crash when localStorage writes are blocked", () => {
    stubMatchMedia(false);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    renderProvider();

    expect(screen.getByTestId("theme")).toHaveTextContent("light");

    fireEvent.click(screen.getByRole("button", { name: "Alternar tema" }));

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
