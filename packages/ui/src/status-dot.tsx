import * as React from "react";
import { cn } from "./utils";

export interface StatusDotProps {
  /** Text shown next to the dot, e.g. "Live" or "New" */
  label: string;
  /** Color of the dot. Defaults to currentColor. */
  color?: string;
  className?: string;
}

export function StatusDot({ label, color, className }: StatusDotProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[11px] text-foreground/70",
        className
      )}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full animate-pulse"
        style={{ backgroundColor: color || "currentColor" }}
      />
      {label}
    </span>
  );
}
