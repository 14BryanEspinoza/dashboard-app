import { useState } from "react";
import { FiDollarSign, FiLayers, FiPackage, FiShoppingCart } from "react-icons/fi";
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
import { CategoriesChart, KpiCard, ProductsStockChart } from "@components/Molecules";

const styleBase = "flex flex-col gap-6";

export const DashboardSection = () => {
  const { inventory } = useInventoryContext();
  const [now] = useState(() => new Date());

  const summary = monthlySummary(inventory.orders, now);
  const monthlyOrders = ordersInMonth(inventory.orders, now);
  const activity = recentOrders(inventory.orders);

  return (
    <section className={styleBase}>
      <h1 className="text-2xl font-bold text-text">Panel</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Productos" value={inventory.products.length} icon={FiPackage} />
        <KpiCard label="Unidades en stock" value={totalStock(inventory.products)} icon={FiLayers} />
        <KpiCard label="Órdenes del mes" value={monthlyOrders.length} icon={FiShoppingCart} />
        <KpiCard
          label="Ingresos del mes"
          value={formatCurrency(summary.currentMonth.revenue)}
          icon={FiDollarSign}
          trendPercentage={summary.trendPercentage}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ProductsStockChart products={inventory.products} />
        <CategoriesChart products={inventory.products} />
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 md:p-5">
        <h2 className="text-base font-bold text-text">Actividad reciente</h2>

        {activity.length === 0 ? (
          <p className="text-sm text-text-muted">Sin órdenes registradas.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {activity.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-1 py-3 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-semibold text-text">{order.client}</p>
                  <p className="text-xs text-text-muted">
                    {order.productName} · {order.quantity} × {formatCurrency(order.unitPrice)}
                  </p>
                </div>

                <div className="text-sm text-text-muted md:text-right">
                  <p className="font-semibold text-text">{formatCurrency(orderTotal(order))}</p>
                  <p className="text-xs">{formatDateTime(order.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
};
