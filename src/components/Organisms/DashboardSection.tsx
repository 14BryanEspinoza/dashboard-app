import { useState } from "react";
import { FiShoppingCart } from "react-icons/fi";
import { useInventoryContext } from "@context";
import {
  formatCurrency,
  formatDateTime,
  monthlySummary,
  orderTotal,
  ordersInMonth,
  recentOrders,
  totalStock,
} from "@utils";
import { KpiCard, ScreenHeader } from "@components/Molecules";
import { CategoriesChart } from "@components/Molecules/CategoriesChart";
import { ProductsStockChart } from "@components/Molecules/ProductsStockChart";

const statsGrid =
  "mb-8 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-4 md:mb-12 md:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] md:gap-6";

const activityRow =
  "flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0";

export const DashboardSection = () => {
  const { inventory } = useInventoryContext();
  const [now] = useState(() => new Date());

  const summary = monthlySummary(inventory.orders, now);
  const monthlyOrders = ordersInMonth(inventory.orders, now);
  const activity = recentOrders(inventory.orders);

  return (
    <section>
      <ScreenHeader title="Bienvenido de nuevo" />

      <section className={statsGrid}>
        <KpiCard label="Total Productos" value={inventory.products.length} />
        <KpiCard label="Stock Total" value={totalStock(inventory.products)} />
        <KpiCard label="Órdenes del Mes" value={monthlyOrders.length} />
        <KpiCard
          label="Ingresos del mes"
          value={formatCurrency(summary.currentMonth.revenue)}
          trendPercentage={summary.trendPercentage}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ProductsStockChart products={inventory.products} />
        </div>

        <CategoriesChart products={inventory.products} />
      </section>

      <section className="mt-12 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-text">Actividad Reciente</h2>

        {activity.length === 0 ? (
          <p className="py-4 text-center text-sm text-text-muted">
            No hay actividad reciente registrada.
          </p>
        ) : (
          <div>
            {activity.map((order) => (
              <div key={order.id} className={activityRow}>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <FiShoppingCart aria-hidden="true" className="h-4 w-4" />
                  </span>

                  <div>
                    <p className="font-semibold text-text">{order.client}</p>
                    <small className="text-xs text-text-muted">
                      {order.productName} ({order.quantity} uds)
                    </small>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-text">{formatCurrency(orderTotal(order))}</p>
                  <small className="text-xs text-text-muted">
                    {formatDateTime(order.createdAt)}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
};
