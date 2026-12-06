import "chart.js/auto";
import type { ChartData, ChartOptions } from "chart.js";
import { Line } from "react-chartjs-2";
import { useTheme } from "@context";
import { formatCurrency, type RevenuePoint } from "@utils";

interface Props {
  points: RevenuePoint[];
}

export const RevenueChart = ({ points }: Props) => {
  const { theme } = useTheme();
  const tickColor = theme === "dark" ? "#94a3b8" : "#64748b";
  const gridColor = theme === "dark" ? "#334155" : "#e2e8f0";
  const chartLabel = `Ingresos mensuales: ${points
    .map((point) => `${point.label}, ${formatCurrency(point.revenue)}`)
    .join("; ")}.`;

  const chartData: ChartData<"line"> = {
    labels: points.map((point) => point.label),
    datasets: [
      {
        label: "Ingresos",
        data: points.map((point) => point.revenue),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59, 130, 246, 0.15)",
        pointBackgroundColor: "#3b82f6",
        pointRadius: 3,
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const chartOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => formatCurrency(context.parsed.y ?? 0),
        },
      },
    },
    scales: {
      x: {
        ticks: { color: tickColor },
        grid: { color: gridColor, tickColor: gridColor },
        border: { color: gridColor },
      },
      y: {
        beginAtZero: true,
        ticks: { color: tickColor },
        grid: { color: gridColor, tickColor: gridColor },
        border: { color: gridColor },
      },
    },
  };

  if (points.every((point) => point.revenue === 0)) {
    return <p className="text-sm text-text-muted">Sin ingresos registrados en este rango.</p>;
  }

  return (
    <div className="h-[250px] md:h-[300px]" role="img" aria-label={chartLabel}>
      <Line data={chartData} options={chartOptions} />
    </div>
  );
};
