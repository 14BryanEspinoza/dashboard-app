import { FiArrowDown, FiArrowUp } from "react-icons/fi";

interface Props {
  label: string;
  value: string | number;
  trendPercentage?: number | null;
}

const styleBase =
  "flex flex-col items-center gap-2 rounded-[1.25rem] border border-glass-border bg-glass p-5 text-center shadow-md backdrop-blur-md transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg md:gap-3 md:p-6";

export const KpiCard = ({ label, value, trendPercentage }: Props) => {
  const hasTrend = trendPercentage !== undefined && trendPercentage !== null;
  const isPositive = (trendPercentage ?? 0) >= 0;
  const TrendIcon = isPositive ? FiArrowUp : FiArrowDown;
  const roundedTrend = Math.abs(Math.round(trendPercentage ?? 0));

  return (
    <article aria-label={label} className={styleBase}>
      <span className="text-xs font-medium uppercase tracking-wide text-text-muted md:text-sm">
        {label}
      </span>

      <p className="text-2xl font-bold leading-tight text-text md:text-[2rem]">{value}</p>

      {hasTrend && (
        <span
          className={`flex items-center gap-1 text-xs font-medium md:text-sm ${
            isPositive ? "text-success" : "text-danger"
          }`}
        >
          <TrendIcon aria-hidden="true" className="h-4 w-4" />
          <span>{roundedTrend}% vs. mes anterior</span>
        </span>
      )}
    </article>
  );
};
