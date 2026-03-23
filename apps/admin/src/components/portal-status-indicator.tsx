"use client";

import { useSettings } from "@/hooks/use-settings";
import type { HackathonSettings } from "@hatch/types";

export function PortalStatusIndicator() {
  const { data: settings } = useSettings();
  const s = settings as HackathonSettings | undefined;
  const isOpen = s?.portal_active ?? false;

  return (
    <span className="inline-flex items-center gap-2 text-[11px] text-muted-foreground">
      <span
        className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-[#22c55e] animate-pulse" : "bg-muted-foreground/50"}`}
      />
      {isOpen ? "Portal live" : "Portal closed"}
    </span>
  );
}
