import { InventorySection } from "@components";
import { InventoryProvider } from "@context";

function App() {
  return (
    <InventoryProvider>
      <main className="mx-auto min-h-dvh w-full max-w-5xl p-4 md:p-8">
        <InventorySection />
      </main>
    </InventoryProvider>
  );
}

export default App;
