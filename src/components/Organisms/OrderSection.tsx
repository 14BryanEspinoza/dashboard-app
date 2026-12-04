import { useState } from "react";
import type { OrderId } from "@models";
import { sortOrdersByNewest } from "@utils";
import { useInventoryContext } from "@context";
import { OrderForm, OrderRow } from "@components/Molecules";

const styleBase = "flex flex-col gap-6";

const emptyStateBase =
  "rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center text-sm text-text-muted";

export const OrderSection = () => {
  const { inventory, addOrder, removeOrder } = useInventoryContext();
  const [pendingDeleteId, setPendingDeleteId] = useState<OrderId | null>(null);

  const orders = sortOrdersByNewest(inventory.orders);

  const handleConfirmRemove = (orderId: OrderId) => {
    removeOrder(orderId);
    setPendingDeleteId(null);
  };

  return (
    <section className={styleBase}>
      <h1 className="text-2xl font-bold text-text">Órdenes</h1>

      <OrderForm products={inventory.products} onSubmit={addOrder} />

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-text">Registro de órdenes</h2>

        {orders.length === 0 ? (
          <p className={emptyStateBase}>Todavía no hay órdenes registradas.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full border-collapse">
              <thead className="hidden md:table-header-group">
                <tr className="border-b border-border text-left text-xs font-semibold uppercase text-text-muted">
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Cantidad</th>
                  <th className="px-4 py-3">Precio unitario</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>

              <tbody className="block md:table-row-group">
                {orders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    isConfirming={pendingDeleteId === order.id}
                    onRequestRemove={() => setPendingDeleteId(order.id)}
                    onCancelRemove={() => setPendingDeleteId(null)}
                    onConfirmRemove={() => handleConfirmRemove(order.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
