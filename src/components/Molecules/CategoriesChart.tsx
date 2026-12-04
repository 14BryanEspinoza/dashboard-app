import type { ChartData, ChartOptions } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import type { Product } from "@models";
import { categoryCounts } from "@utils";

interface Props {
  products: Product[];
}

interface CategoryEntry {
  category: string;
  count: number;
}

const CATEGORY_COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#10b981", "#64748b"];

const styleBase = "flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 md:p-5";

const chartData = (entries: CategoryEntry[]): ChartData<"doughnut"> => ({
  labels: entries.map((entry) => entry.category),
  datasets: [
    {
      label: "Productos",
      data: entries.map((entry) => entry.count),
      backgroundColor: entries.map((_, index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length]),
      borderColor: "#ffffff",
      borderWidth: 2,
    },
  ],
});

const chartOptions: ChartOptions<"doughnut"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "bottom" },
  },
};

export const CategoriesChart = ({ products }: Props) => {
  const categories = categoryCounts(products);

  return (
    <section className={styleBase}>
      <h3 className="text-base font-bold text-text">Productos por categoría</h3>

      {categories.length === 0 ? (
        <p className="text-sm text-text-muted">Sin datos para mostrar.</p>
      ) : (
        <div className="h-64">
          <Doughnut data={chartData(categories)} options={chartOptions} />
        </div>
      )}
    </section>
  );
};
