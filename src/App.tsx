import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AppShell } from "@components/Organisms/AppShell";
import { InventorySection } from "@components/Organisms/InventorySection";
import { OrderSection } from "@components/Organisms/OrderSection";
import { InventoryProvider, ThemeProvider } from "@context";

const DashboardSection = lazy(() =>
  import("@components/Organisms/DashboardSection").then((module) => ({
    default: module.DashboardSection,
  })),
);

function App() {
  return (
    <ThemeProvider>
      <InventoryProvider>
        <AppShell>
          <Suspense fallback={<p className="text-sm text-text-muted">Cargando panel…</p>}>
            <Routes>
              <Route path="/" element={<DashboardSection />} />
              <Route path="/inventario" element={<InventorySection />} />
              <Route path="/ordenes" element={<OrderSection />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppShell>
      </InventoryProvider>
    </ThemeProvider>
  );
}

export default App;
