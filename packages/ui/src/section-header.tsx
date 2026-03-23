import * as React from "react";
import { cn } from "./utils";

export interface SectionHeaderProps {
  /** Small label above the title */
  label?: string;
  /** Main heading */
  title: string;
  /** Description text below the title */
  description?: string;
  /** Right-side slot for status indicators, badges, etc. */
  trailing?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  label,
  title,
  description,
  trailing,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "space-y-1.5 pb-4",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        {label && (
          <p className="text-xs text-muted-foreground">
            {label}
          </p>
        )}
        {trailing}
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      {description && (
        <p className="max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
