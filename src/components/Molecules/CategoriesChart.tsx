import "chart.js/auto";
import type { ChartData, ChartOptions } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { useTheme } from "@context";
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

const styleBase =
  "flex h-full flex-col rounded-[1.25rem] border border-glass-border bg-glass p-5 shadow-md backdrop-blur-md transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg md:p-6";

const chartData = (entries: CategoryEntry[]): ChartData<"doughnut"> => ({
  labels: entries.map((entry) => entry.category),
  datasets: [
    {
      label: "Productos",
      data: entries.map((entry) => entry.count),
      backgroundColor: entries.map((_, index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length]),
      borderWidth: 0,
    },
  ],
});

export const CategoriesChart = ({ products }: Props) => {
  const { theme } = useTheme();
  const categories = categoryCounts(products);
  const tickColor = theme === "dark" ? "#94a3b8" : "#64748b";
  const chartLabel = `Productos por categoría: ${categories
    .map((entry) => `${entry.category}, ${entry.count}`)
    .join("; ")}.`;

  const chartOptions: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: tickColor },
      },
    },
  };

  return (
    <section className={styleBase}>
      <h2 className="mb-8 text-base font-bold text-text md:text-xl">Productos por categoría</h2>

      {categories.length === 0 ? (
        <p className="text-sm text-text-muted">Sin datos para mostrar.</p>
      ) : (
        <div className="h-62.5 xl:h-75" role="img" aria-label={chartLabel}>
          <Doughnut data={chartData(categories)} options={chartOptions} />
        </div>
      )}
    </section>
  );
};
