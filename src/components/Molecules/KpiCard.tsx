import type { IconType } from "react-icons";
import { FiArrowDown, FiArrowUp } from "react-icons/fi";

interface Props {
  label: string;
  value: string | number;
  icon: IconType;
  trendPercentage?: number | null;
}

const styleBase = "flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 md:p-5";

export const KpiCard = ({ label, value, icon: Icon, trendPercentage }: Props) => {
  const hasTrend = trendPercentage !== undefined && trendPercentage !== null;
  const isPositive = (trendPercentage ?? 0) >= 0;
  const TrendIcon = isPositive ? FiArrowUp : FiArrowDown;
  const roundedTrend = Math.abs(Math.round(trendPercentage ?? 0));

  return (
    <article aria-label={label} className={styleBase}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-text-muted">{label}</p>

        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      </div>

      <p className="text-2xl font-bold text-text">{value}</p>

      {hasTrend && (
        <p
          className={`flex items-center gap-1 text-xs font-semibold ${
            isPositive ? "text-success" : "text-danger"
          }`}
        >
          <TrendIcon aria-hidden="true" className="h-3.5 w-3.5" />
          <span>{roundedTrend}% vs. mes anterior</span>
        </p>
      )}
    </article>
  );
};
