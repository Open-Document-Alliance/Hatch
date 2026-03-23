"use client";

import { StatusDot } from "@hatch/ui";
import { createClient } from "@/lib/supabase-browser";
import { useQuery } from "@tanstack/react-query";

export function PortalStatusDot() {
  const supabase = createClient();

  const { data: isOpen } = useQuery({
    queryKey: ["portal-status"],
    queryFn: async () => {
      const { data } = await supabase
        .from("hackathon_settings")
        .select("portal_active")
        .eq("id", 1)
        .single();
      return data?.portal_active ?? false;
    },
    refetchInterval: 5_000,
  });

  if (isOpen === undefined) return null;

  return (
    <StatusDot
      label={isOpen ? "Live" : "Closed"}
      color={isOpen ? "#22c55e" : "#888"}
    />
  );
}
