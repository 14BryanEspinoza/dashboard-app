import { useInventoryContext } from "@context";
import { Button } from "@components/Atoms";

export const WelcomeScreen = () => {
  const { gate, storageAvailable, startWithDemo, startEmpty } = useInventoryContext();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg p-6 text-text">
      <section className="w-full max-w-md rounded-2xl border border-glass-border bg-glass p-8 text-center shadow-md backdrop-blur-md">
        <div className="mb-6 flex items-center justify-center gap-3 text-2xl font-bold text-primary">
          <img src="/icon.png" alt="" width={40} height={40} aria-hidden="true" />
          <span>DashboardApp</span>
        </div>

        <h1 className="text-2xl font-bold text-text">Bienvenido a DashboardApp</h1>

        <p className="mt-3 text-sm text-text-muted">
          Administra tu inventario y tus órdenes de venta desde un solo lugar.
        </p>

        {gate === "recovery" && (
          <p
            role="status"
            className="mt-6 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger"
          >
            No pudimos leer los datos guardados en este navegador.
          </p>
        )}

        {!storageAvailable && (
          <p
            role="status"
            className="mt-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning"
          >
            Este navegador no permite guardar datos; la app funcionará solo en esta sesión.
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <Button className="w-full py-3" onClick={startWithDemo}>
            Empezar con datos de ejemplo
          </Button>

          <Button variant="secondary" className="w-full py-3" onClick={startEmpty}>
            Empezar vacío
          </Button>
        </div>
      </section>
    </div>
  );
};
