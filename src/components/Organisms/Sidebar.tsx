import { useRef } from "react";
import type { IconType } from "react-icons";
import { FiGrid, FiPackage, FiShoppingCart, FiUsers } from "react-icons/fi";
import { NavLink } from "react-router";
import { useSidebar } from "@context";
import { useFocusTrap } from "@hooks/useFocusTrap";
import { useMediaQuery } from "@hooks/useMediaQuery";
import { ThemeToggle } from "@components/Atoms";

interface NavItem {
  to: string;
  label: string;
  icon: IconType;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Panel de Control", icon: FiGrid, end: true },
  { to: "/inventario", label: "Inventario", icon: FiPackage },
  { to: "/ordenes", label: "Órdenes", icon: FiShoppingCart },
  { to: "/clientes", label: "Clientes", icon: FiUsers },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `group flex items-center gap-4 rounded-xl px-5 py-3 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
    isActive ? "bg-primary text-white shadow-md" : "text-text-muted hover:bg-bg hover:text-primary"
  }`;

export const Sidebar = () => {
  const { isOpen, close } = useSidebar();
  const asideRef = useRef<HTMLElement>(null);
  const isDesktop = useMediaQuery("(min-width: 64rem)", true);

  useFocusTrap({ active: isOpen, containerRef: asideRef, onClose: close });

  return (
    <aside
      ref={asideRef}
      id="sidebar"
      role="navigation"
      aria-label="Navegación principal"
      inert={!isOpen && !isDesktop}
      className={`fixed inset-y-0 left-0 z-30 flex w-[300px] flex-col justify-between border-r border-border bg-sidebar px-6 py-8 transition-transform duration-500 ease-out lg:translate-x-0 ${
        isOpen ? "translate-x-0 shadow-lg" : "-translate-x-full"
      }`}
    >
      <div>
        <NavLink
          to="/"
          onClick={close}
          aria-label="Ir al inicio de DashboardApp"
          className="mb-12 flex items-center gap-3 text-2xl font-bold text-primary transition-all hover:scale-[1.02] hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <img src="/icon.png" alt="" width={32} height={32} aria-hidden="true" />
          <span>DashboardApp</span>
        </NavLink>

        <nav>
          <ul className="flex flex-col gap-3">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={linkClass} onClick={close}>
                  <Icon
                    aria-hidden="true"
                    className="h-5 w-5 transition-transform duration-200 group-hover:scale-110"
                  />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border pt-8">
        <ThemeToggle />
        <p className="mt-4 text-center text-xs text-text-muted">© 2026 DashboardApp</p>
      </div>
    </aside>
  );
};
