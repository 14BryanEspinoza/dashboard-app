import type { ComponentPropsWithoutRef } from "react";

interface Props extends ComponentPropsWithoutRef<"input"> {
  id: string;
  label: string;
  error?: string;
}

export const FloatingInput = ({ id, label, error, className = "", ...rest }: Props) => {
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <input
        {...rest}
        id={id}
        placeholder=" "
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`field__control ${error ? "field__control--invalid" : ""} ${className}`}
      />

      <label htmlFor={id} className="field__label">
        {label}
      </label>

      {error && (
        <p id={errorId} className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
};
