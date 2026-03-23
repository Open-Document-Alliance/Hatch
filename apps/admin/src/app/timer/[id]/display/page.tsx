"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CountdownDisplay } from "@hatch/ui/countdown";
import { createClient } from "@/lib/supabase-browser";
import type { Timer, TimerBroadcast } from "@hatch/types";

export default function TimerDisplayPage() {
  const params = useParams();
  const timerId = params.id as string;
  const [timer, setTimer] = useState<Timer | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();

    // Load timer
    async function loadTimer() {
      const { data, error: fetchError } = await supabase
        .from("timers")
        .select("*")
        .eq("id", timerId)
        .single();

      if (fetchError) {
        setError("Timer not found");
        return;
      }
      setTimer(data as Timer);
    }

    loadTimer();

    // Subscribe to broadcast events
    const channel = supabase
      .channel("timer-sync")
      .on("broadcast", { event: "timer-action" }, (payload) => {
        const msg = payload.payload as TimerBroadcast;
        if (msg.timerId === timerId) {
          if (msg.action === "start") {
            setTimer((prev) =>
              prev
                ? { ...prev, started_at: new Date(msg.serverTime).toISOString() }
                : prev
            );
          } else if (msg.action === "reset") {
            setTimer((prev) => (prev ? { ...prev, started_at: null } : prev));
          }
        }
      })
      .subscribe();

    // Also subscribe to DB changes for the timer
    const dbChannel = supabase
      .channel("timer-db-changes")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "timers",
          filter: `id=eq.${timerId}`,
        },
        (payload) => {
          setTimer(payload.new as Timer);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(dbChannel);
    };
  }, [timerId]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-xl text-gray-500">{error}</p>
      </div>
    );
  }

  if (!timer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-xl text-gray-500">Loading timer...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <CountdownDisplay
        deadline={timer.deadline}
        startedAt={timer.started_at}
        title={timer.title}
        className="w-full max-w-6xl"
      />
    </div>
  );
}
