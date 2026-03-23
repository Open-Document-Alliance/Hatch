"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export function CheckInToggle({
  userId,
  isCheckedIn,
}: {
  userId: string;
  isCheckedIn: boolean;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [checked, setChecked] = useState(isCheckedIn);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    const newVal = !checked;
    setChecked(newVal);

    const { error } = await supabase
      .from("profiles")
      .update({
        is_checked_in: newVal,
        checked_in_at: newVal ? new Date().toISOString() : null,
      })
      .eq("id", userId);

    if (error) {
      setChecked(!newVal);
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? "bg-foreground" : "bg-accent"
      } ${loading ? "opacity-50" : ""}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}
