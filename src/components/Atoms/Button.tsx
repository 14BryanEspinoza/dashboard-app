import type { ComponentPropsWithRef } from "react";

interface Props extends ComponentPropsWithRef<"button"> {
  variant?: "primary" | "secondary" | "danger";
}

const styleBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const variantStyles: Record<NonNullable<Props["variant"]>, string> = {
  primary: "bg-primary text-white hover:opacity-90",
  secondary: "border border-border bg-surface text-text hover:bg-surface-muted",
  danger: "border border-danger text-danger hover:bg-danger/10",
};

export const Button = ({
  variant = "primary",
  type = "button",
  className = "",
  ...rest
}: Props) => {
  return (
    <button
      type={type}
      className={`${styleBase} ${variantStyles[variant]} ${className}`}
      {...rest}
    />
  );
};
