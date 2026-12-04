import { Navigate, Route, Routes } from "react-router";
import { AppHeader, DashboardSection, InventorySection, OrderSection } from "@components";
import { InventoryProvider } from "@context";

function App() {
  return (
    <InventoryProvider>
      <div className="flex min-h-dvh flex-col bg-bg">
        <AppHeader />

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 md:p-8">
          <Routes>
            <Route path="/" element={<DashboardSection />} />
            <Route path="/inventario" element={<InventorySection />} />
            <Route path="/ordenes" element={<OrderSection />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </InventoryProvider>
  );
}

export default App;
