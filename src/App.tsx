import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AppShell } from "@components/Organisms/AppShell";
import { ClientsSection } from "@components/Organisms/ClientsSection";
import { DashboardSkeleton } from "@components/Organisms/DashboardSkeleton";
import { ErrorBoundary } from "@components/Organisms/ErrorBoundary";
import { InventorySection } from "@components/Organisms/InventorySection";
import { OrderSection } from "@components/Organisms/OrderSection";
import { WelcomeScreen } from "@components/Organisms/WelcomeScreen";
import { InventoryProvider, ThemeProvider, ToastProvider, useInventoryContext } from "@context";

const DashboardSection = lazy(() =>
  import("@components/Organisms/DashboardSection").then((module) => ({
    default: module.DashboardSection,
  })),
);

const AppContent = () => {
  const { gate } = useInventoryContext();

  if (gate !== "ready") {
    return <WelcomeScreen />;
  }

  return (
    <AppShell>
      <Suspense fallback={<DashboardSkeleton />}>
        <Routes>
          <Route path="/" element={<DashboardSection />} />
          <Route path="/inventario" element={<InventorySection />} />
          <Route path="/ordenes" element={<OrderSection />} />
          <Route path="/clientes" element={<ClientsSection />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <InventoryProvider>
          <ErrorBoundary>
            <AppContent />
          </ErrorBoundary>
        </InventoryProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
