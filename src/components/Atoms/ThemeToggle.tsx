import { useTheme } from "@context";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label="Cambiar entre modo claro y oscuro"
      className="flex w-full cursor-pointer items-center justify-between rounded-full border border-glass-border bg-bg px-5 py-2.5 text-sm font-medium text-text transition-all hover:border-primary hover:shadow-sm"
    >
      <span>{isDark ? "Modo Claro" : "Modo Oscuro"}</span>
      <span aria-hidden="true" className="text-lg">
        {isDark ? "☀️" : "🌙"}
      </span>
    </button>
  );
};
