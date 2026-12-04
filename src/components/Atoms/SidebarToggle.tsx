import { FiMenu, FiX } from "react-icons/fi";
import { useSidebar } from "@context";

export const SidebarToggle = () => {
  const { isOpen, toggle } = useSidebar();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-controls="sidebar"
      aria-expanded={isOpen}
      aria-label={isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
      className="cursor-pointer text-2xl text-text lg:hidden"
    >
      {isOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
    </button>
  );
};
