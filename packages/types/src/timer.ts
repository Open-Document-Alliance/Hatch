import { z } from "zod";

export const TimerPhase = {
  NORMAL: "normal",
  LAST_HOUR: "last_hour",
  LAST_10_MIN: "last_10_min",
  LAST_MINUTE: "last_minute",
  LAST_10_SEC: "last_10_sec",
  FINISHED: "finished",
} as const;

export type TimerPhase = (typeof TimerPhase)[keyof typeof TimerPhase];

export const createTimerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  deadline: z.string().datetime("Invalid deadline"),
});

export type CreateTimerInput = z.infer<typeof createTimerSchema>;

export interface Timer {
  id: string;
  title: string;
  deadline: string;
  started_at: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export type TimerAction = "start" | "pause" | "reset";

export interface TimerBroadcast {
  action: TimerAction;
  timerId: string;
  serverTime: number;
  deadline?: string;
  started_at?: string | null;
}

export function getTimerPhase(remainingMs: number): TimerPhase {
  if (remainingMs <= 0) return TimerPhase.FINISHED;
  if (remainingMs <= 10_000) return TimerPhase.LAST_10_SEC;
  if (remainingMs <= 60_000) return TimerPhase.LAST_MINUTE;
  if (remainingMs <= 600_000) return TimerPhase.LAST_10_MIN;
  if (remainingMs <= 3_600_000) return TimerPhase.LAST_HOUR;
  return TimerPhase.NORMAL;
}
