import type { ComponentPropsWithRef } from "react";

interface Props extends ComponentPropsWithRef<"select"> {
  id: string;
  label: string;
}

const selectClass =
  "w-full cursor-pointer rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

export const Select = ({ id, label, className = "", ...rest }: Props) => {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-wide text-text-muted">
        {label}
      </label>

      <select id={id} className={`${selectClass} ${className}`} {...rest} />
    </div>
  );
};
