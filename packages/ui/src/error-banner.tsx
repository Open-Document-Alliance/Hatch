import * as React from "react";
import { cn } from "./utils";

export interface ErrorBannerProps {
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export function ErrorBanner({ children, className, icon }: ErrorBannerProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 border border-border bg-accent px-4 py-3 text-sm text-foreground",
        className
      )}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <span>{children}</span>
    </div>
  );
}
