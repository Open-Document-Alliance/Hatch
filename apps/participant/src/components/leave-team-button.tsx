"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, toast } from "@hatch/ui";
import { createClient } from "@/lib/supabase-browser";
import { LogOut } from "lucide-react";

export function LeaveTeamButton() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  async function handleLeave() {
    if (!confirm("Are you sure you want to leave your team?")) return;

    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase
        .from("profiles")
        .update({ team_id: null, updated_at: new Date().toISOString() })
        .eq("id", user.id);
    }

    toast.success("You have left the team");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Button
      variant="destructive"
      onClick={handleLeave}
      disabled={loading}
      className="gap-2"
    >
      <LogOut className="h-4 w-4" />
      {loading ? "Leaving..." : "Leave team"}
    </Button>
  );
}
