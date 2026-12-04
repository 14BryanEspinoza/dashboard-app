import { NavLink } from "react-router";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? "bg-primary/10 text-primary" : "text-text-muted hover:text-text"
  }`;

export const AppHeader = () => {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between md:px-8 md:py-4">
        <p className="text-lg font-bold text-text">Dashboard</p>

        <nav className="flex flex-wrap gap-1" aria-label="Navegación principal">
          <NavLink to="/" end className={navLinkClass}>
            Panel
          </NavLink>
          <NavLink to="/inventario" className={navLinkClass}>
            Inventario
          </NavLink>
          <NavLink to="/ordenes" className={navLinkClass}>
            Órdenes
          </NavLink>
        </nav>
      </div>
    </header>
  );
};
