import type { ComponentPropsWithoutRef } from "react";

interface Props extends ComponentPropsWithoutRef<"input"> {
  id: string;
  label: string;
  error?: string;
}

const styleBase =
  "w-full rounded-lg border bg-surface-muted px-3 py-2 text-sm text-text transition-colors placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40";

export const Input = ({ id, label, error, className = "", ...rest }: Props) => {
  const errorId = `${id}-error`;

  return (
    <div className="flex w-full flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-text-muted">
        {label}
      </label>

      <input
        {...rest}
        id={id}
        className={`${styleBase} ${error ? "border-danger" : "border-border"} ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />

      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
};
