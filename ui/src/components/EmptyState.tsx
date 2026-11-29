import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../cn";

export type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  /** A Lucide icon, e.g. <Users /> */
  icon?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  /** Usually one primary Button that creates the first item. */
  action?: ReactNode;
};

/** Placeholder for an empty list or search: an icon, a title, a short explanation and an action. */
export function EmptyState({ icon, title, children, action, className, ...props }: EmptyStateProps) {
  return (
    <div className={cn("sh-empty", className)} {...props}>
      {icon && <div className="sh-empty__icon">{icon}</div>}
      <h3 className="sh-empty__title">{title}</h3>
      {children && <p className="sh-empty__body">{children}</p>}
      {action}
    </div>
  );
}
