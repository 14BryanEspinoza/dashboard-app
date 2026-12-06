import "chart.js/auto";
import type { ChartData, ChartOptions } from "chart.js";
import { Bar } from "react-chartjs-2";
import { useTheme } from "@context";
import type { Product } from "@models";
import { lowestStockProducts } from "@utils";

interface Props {
  products: Product[];
}

const styleBase =
  "flex h-full flex-col rounded-[1.25rem] border border-glass-border bg-glass p-5 shadow-md backdrop-blur-md transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg md:p-6";

const chartData = (products: Product[]): ChartData<"bar"> => ({
  labels: products.map((product) => product.name),
  datasets: [
    {
      label: "Stock Actual",
      data: products.map((product) => product.stock),
      backgroundColor: "#3b82f6",
    },
  ],
});

export const ProductsStockChart = ({ products }: Props) => {
  const { theme } = useTheme();
  const lowestStock = lowestStockProducts(products);
  const tickColor = theme === "dark" ? "#94a3b8" : "#64748b";
  const gridColor = theme === "dark" ? "#334155" : "#e2e8f0";
  const chartLabel = `Stock actual por producto: ${lowestStock
    .map((product) => `${product.name}, ${product.stock} unidades`)
    .join("; ")}.`;

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        ticks: { color: tickColor },
        grid: { color: gridColor, tickColor: gridColor },
        border: { color: gridColor },
      },
      y: {
        beginAtZero: true,
        ticks: { color: tickColor, precision: 0 },
        grid: { color: gridColor, tickColor: gridColor },
        border: { color: gridColor },
      },
    },
  };

  return (
    <section className={styleBase}>
      <h2 className="mb-8 text-base font-bold text-text md:text-xl">Productos con menor stock</h2>

      {lowestStock.length === 0 ? (
        <p className="text-sm text-text-muted">Sin datos para mostrar.</p>
      ) : (
        <div className="h-62.5 xl:h-75" role="img" aria-label={chartLabel}>
          <Bar data={chartData(lowestStock)} options={chartOptions} />
        </div>
      )}
    </section>
  );
};
