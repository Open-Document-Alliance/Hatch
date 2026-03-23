"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@hatch/ui";
import { createClient } from "@/lib/supabase-browser";

export function TeamCompleteToggle({
  teamId,
  isComplete,
}: {
  teamId: string;
  isComplete: boolean;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    await supabase
      .from("teams")
      .update({ is_complete: !isComplete })
      .eq("id", teamId);
    setLoading(false);
    router.refresh();
  }

  return (
    <Button
      variant={isComplete ? "secondary" : "default"}
      size="sm"
      onClick={handleToggle}
      disabled={loading}
    >
      {isComplete ? "Reopen" : "Mark complete"}
    </Button>
  );
}
