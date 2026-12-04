import type { ChartData, ChartOptions } from "chart.js";
import { Bar } from "react-chartjs-2";
import type { Product } from "@models";
import { lowestStockProducts } from "@utils";

interface Props {
  products: Product[];
}

const styleBase = "flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 md:p-5";

const chartData = (products: Product[]): ChartData<"bar"> => ({
  labels: products.map((product) => product.name),
  datasets: [
    {
      label: "Stock",
      data: products.map((product) => product.stock),
      backgroundColor: "#2563eb",
      borderRadius: 6,
    },
  ],
});

const chartOptions: ChartOptions<"bar"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0 },
    },
  },
};

export const ProductsStockChart = ({ products }: Props) => {
  const lowestStock = lowestStockProducts(products);

  return (
    <section className={styleBase}>
      <h3 className="text-base font-bold text-text">Productos con menor stock</h3>

      {lowestStock.length === 0 ? (
        <p className="text-sm text-text-muted">Sin datos para mostrar.</p>
      ) : (
        <div className="h-64">
          <Bar data={chartData(lowestStock)} options={chartOptions} />
        </div>
      )}
    </section>
  );
};
