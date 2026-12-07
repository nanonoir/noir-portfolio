import type { ReactNode } from "react";

export const ACTION_RESULT_VARIANTS = {
  ERROR: "error",
  INFO: "info",
  SUCCESS: "success",
  WARNING: "warning",
} as const;

export type ActionResultVariant = (typeof ACTION_RESULT_VARIANTS)[keyof typeof ACTION_RESULT_VARIANTS];

type ActionResultCardProps = {
  children?: ReactNode;
  message: string;
  title: string;
  variant: ActionResultVariant;
};

const variantClasses: Record<ActionResultVariant, string> = {
  error: "status-danger",
  info: "border-border bg-surface/30 text-body-foreground",
  success: "border-success/30 bg-success-surface text-success",
  warning: "status-warning",
};

export function ActionResultCard({ children, message, title, variant }: ActionResultCardProps) {
  const isError = variant === ACTION_RESULT_VARIANTS.ERROR;

  return (
    <section aria-live={isError ? "assertive" : "polite"} className={`rounded-2xl border p-5 ${variantClasses[variant]}`} role={isError ? "alert" : "status"}>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-2 text-base leading-7 md:text-sm md:leading-6">{message}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}
