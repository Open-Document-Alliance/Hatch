"use client";

import { useState } from "react";
import { AnimatedAdminPage } from "@/components/animated-admin-page";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Skeleton,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  toast,
} from "@hatch/ui";
import {
  Timer,
  Plus,
  Trash2,
  Play,
  RotateCcw,
  Radio,
  ExternalLink,
  Clock,
  CalendarClock,
} from "lucide-react";
import { useTimers, useCreateTimer, useDeleteTimer } from "@/hooks/use-timers";
import { createClient } from "@/lib/supabase-browser";
import type { Timer as TimerType } from "@hatch/types";

function formatDeadline(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTimeUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now();
  if (diff <= 0) return "Passed";
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export default function TimerPage() {
  const { data: timers, isLoading } = useTimers();
  const createTimer = useCreateTimer();
  const deleteTimer = useDeleteTimer();
  const supabase = createClient();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");

  const timersList = (timers ?? []) as TimerType[];
  const activeTimers = timersList.filter((t) => t.is_active);
  const idleTimers = timersList.filter((t) => !t.is_active);

  async function handleCreate() {
    if (!title.trim() || !deadline) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    createTimer.mutate(
      {
        title: title.trim(),
        deadline: new Date(deadline).toISOString(),
        userId: user.id,
      },
      {
        onSuccess: () => {
          toast.success("Timer created successfully");
          setTitle("");
          setDeadline("");
          setShowCreate(false);
        },
        onError: () => {
          toast.error("Failed to create timer");
        },
      }
    );
  }

  async function handleSetActive(timerId: string) {
    // Deactivate all timers first
    await supabase.from("timers").update({ is_active: false }).neq("id", "");
    // Activate selected
    const { error } = await supabase
      .from("timers")
      .update({ is_active: true })
      .eq("id", timerId);

    if (error) {
      toast.error("Failed to set active timer");
    } else {
      toast.success("Timer set as active");
      // Refetch
      window.location.reload();
    }
  }

  async function handleStart(timerId: string) {
    const { error } = await supabase
      .from("timers")
      .update({ started_at: new Date().toISOString() })
      .eq("id", timerId);

    if (error) {
      toast.error("Failed to start timer");
      return;
    }

    // Broadcast start event
    supabase.channel("timer-sync").send({
      type: "broadcast",
      event: "timer-action",
      payload: { action: "start", timerId, serverTime: Date.now() },
    });

    toast.success("Timer started");
    window.location.reload();
  }

  async function handleReset(timerId: string) {
    const { error } = await supabase
      .from("timers")
      .update({ started_at: null })
      .eq("id", timerId);

    if (error) {
      toast.error("Failed to reset timer");
      return;
    }

    supabase.channel("timer-sync").send({
      type: "broadcast",
      event: "timer-action",
      payload: { action: "reset", timerId, serverTime: Date.now() },
    });

    toast.success("Timer reset");
    window.location.reload();
  }

  function handleDelete(timerId: string) {
    deleteTimer.mutate(timerId, {
      onSuccess: () => {
        toast.success("Timer deleted");
      },
      onError: () => {
        toast.error("Failed to delete timer");
      },
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <AnimatedAdminPage>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
              <Timer className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Timers
              </h1>
              <p className="text-sm text-muted-foreground">
                Create and manage countdown timers
              </p>
            </div>
          </div>

          <Dialog open={showCreate} onOpenChange={setShowCreate}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Timer
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Timer</DialogTitle>
                <DialogDescription>
                  Set up a new countdown timer for your event.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="timer-title">Title</Label>
                  <Input
                    id="timer-title"
                    placeholder="e.g. Hacking Phase"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timer-deadline">Deadline</Label>
                  <Input
                    id="timer-deadline"
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={createTimer.isPending || !title.trim() || !deadline}
                >
                  {createTimer.isPending ? "Creating..." : "Create Timer"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Empty state */}
        {timersList.length === 0 ? (
          <Card className="border-dashed">
            <div className="flex flex-col items-center justify-center px-6 py-16">
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-dashed border-muted-foreground/30 bg-muted/50">
                <Clock className="h-7 w-7 text-muted-foreground/50" />
              </div>
              <p className="mt-4 text-sm font-medium text-foreground">
                No timers yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a countdown timer to display at your event.
              </p>
              <Button
                className="mt-5"
                onClick={() => setShowCreate(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create your first timer
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Active Timers */}
            {activeTimers.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  <h2 className="text-xs font-medium text-muted-foreground">
                    Active
                  </h2>
                </div>
                <div className="grid gap-3">
                  {activeTimers.map((timer) => (
                    <TimerCard
                      key={timer.id}
                      timer={timer}
                      onSetActive={handleSetActive}
                      onStart={handleStart}
                      onReset={handleReset}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Idle Timers */}
            {idleTimers.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-xs font-medium text-muted-foreground">
                  {activeTimers.length > 0 ? "Other Timers" : "All Timers"}
                </h2>
                <div className="grid gap-3">
                  {idleTimers.map((timer) => (
                    <TimerCard
                      key={timer.id}
                      timer={timer}
                      onSetActive={handleSetActive}
                      onStart={handleStart}
                      onReset={handleReset}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AnimatedAdminPage>
  );
}

function TimerCard({
  timer,
  onSetActive,
  onStart,
  onReset,
  onDelete,
}: {
  timer: TimerType;
  onSetActive: (id: string) => void;
  onStart: (id: string) => void;
  onReset: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const isStarted = !!timer.started_at;
  const isPast = new Date(timer.deadline).getTime() < Date.now();

  return (
    <Card
      className={
        timer.is_active
          ? "border-primary/40 bg-primary/[0.03]"
          : "border-border"
      }
    >
      <div>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          {/* Left: Timer info */}
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-foreground">
                {timer.title}
              </h3>
              {timer.is_active && (
                <Badge variant="success" className="shrink-0">Active</Badge>
              )}
              {isStarted && !isPast && (
                <Badge variant="default" className="shrink-0">Running</Badge>
              )}
              {isPast && isStarted && (
                <Badge variant="destructive" className="shrink-0">Finished</Badge>
              )}
              {!timer.is_active && !isStarted && (
                <Badge variant="outline" className="shrink-0">Idle</Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5" />
                {formatDeadline(timer.deadline)}
              </span>
              {!isPast && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {formatTimeUntil(timer.deadline)} remaining
                </span>
              )}
              {isStarted && (
                <span className="text-xs text-muted-foreground/70">
                  Started {new Date(timer.started_at!).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {!timer.is_active && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSetActive(timer.id)}
              >
                <Radio className="mr-1.5 h-3.5 w-3.5" />
                Set Active
              </Button>
            )}
            {timer.is_active && !isStarted && (
              <Button
                variant="default"
                size="sm"
                onClick={() => onStart(timer.id)}
              >
                <Play className="mr-1.5 h-3.5 w-3.5" />
                Start
              </Button>
            )}
            {timer.is_active && isStarted && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onReset(timer.id)}
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Reset
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                window.open(`/timer/${timer.id}/display`, "_blank")
              }
            >
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Cast
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Timer</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete &quot;{timer.title}
                    &quot;? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(timer.id)}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </Card>
  );
}
