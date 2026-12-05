import type { ComponentPropsWithRef } from "react";

interface Props extends ComponentPropsWithRef<"button"> {
  variant?: "primary" | "secondary" | "danger";
}

const styleBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent px-4 py-2 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50";

const variantStyles: Record<NonNullable<Props["variant"]>, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover hover:shadow-md",
  secondary: "border-border bg-surface text-text hover:border-primary hover:text-primary",
  danger: "text-danger hover:border-danger hover:bg-danger/10",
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
