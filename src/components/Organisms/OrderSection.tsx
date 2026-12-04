import { useState } from "react";
import type { OrderId } from "@models";
import { sortOrdersByNewest } from "@utils";
import { useInventoryContext } from "@context";
import { OrderCard, OrderForm, ScreenHeader } from "@components/Molecules";

const panelBase =
  "mb-8 rounded-lg border border-glass-border bg-glass p-6 shadow-md backdrop-blur-md";

const panelTitleRow = "mb-6 flex items-center justify-between gap-4";

const togglerClass =
  "cursor-pointer rounded-lg bg-primary px-4 py-1.5 text-lg font-bold text-white transition-all hover:scale-105 hover:bg-primary-hover";

const ordersGrid = "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6";

export const OrderSection = () => {
  const { inventory, addOrder, removeOrder } = useInventoryContext();
  const [pendingDeleteId, setPendingDeleteId] = useState<OrderId | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const orders = sortOrdersByNewest(inventory.orders);

  const handleConfirmRemove = (orderId: OrderId) => {
    removeOrder(orderId);
    setPendingDeleteId(null);
  };

  return (
    <section>
      <ScreenHeader title="Órdenes de Venta" />

      <div className={panelBase}>
        <div className={panelTitleRow}>
          <h2 className="text-xl font-bold text-text">Agregar Nueva Orden</h2>

          <button
            type="button"
            onClick={() => setIsFormOpen((current) => !current)}
            aria-expanded={isFormOpen}
            aria-controls="order-form"
            aria-label={isFormOpen ? "Cerrar formulario de orden" : "Abrir formulario de orden"}
            className={togglerClass}
          >
            {isFormOpen ? "×" : "+"}
          </button>
        </div>

        {isFormOpen && (
          <div id="order-form">
            <OrderForm products={inventory.products} onSubmit={addOrder} />
          </div>
        )}
      </div>

      {orders.length === 0 ? (
        <p className="w-full py-10 text-center text-sm text-text-muted">
          No hay órdenes registradas.
        </p>
      ) : (
        <div className={ordersGrid}>
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              isConfirming={pendingDeleteId === order.id}
              onRequestRemove={() => setPendingDeleteId(order.id)}
              onCancelRemove={() => setPendingDeleteId(null)}
              onConfirmRemove={() => handleConfirmRemove(order.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
