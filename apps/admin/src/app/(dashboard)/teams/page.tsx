"use client";

import { useMemo, useState } from "react";
import { AnimatedAdminPage } from "@/components/animated-admin-page";
import { type ColumnDef } from "@tanstack/react-table";
import {
  Badge,
  Button,
  DataTable,
  DataTableColumnHeader,
  Skeleton,
  Switch,
  toast,
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@hatch/ui";
import { LayoutDashboard, Copy, Check, ChevronDown, ChevronRight } from "lucide-react";
import { useTeams, useTeamMembers, useToggleTeamComplete } from "@/hooks/use-teams";
import { useSettings } from "@/hooks/use-settings";
import type { Team } from "@hatch/types";

interface TeamMember {
  id: string;
  full_name: string;
  email: string;
  team_id: string;
  is_checked_in: boolean;
}

export default function TeamsPage() {
  const { data: teams, isLoading: loadingTeams } = useTeams();
  const { data: members, isLoading: loadingMembers } = useTeamMembers();
  const { data: settings } = useSettings();
  const toggleComplete = useToggleTeamComplete();

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedTeams, setExpandedTeams] = useState<Set<string>>(new Set());

  const isLoading = loadingTeams || loadingMembers;

  const teamsList = useMemo(() => (teams ?? []) as Team[], [teams]);
  const membersList = useMemo(() => (members ?? []) as TeamMember[], [members]);

  const membersByTeam = useMemo(() => {
    const map: Record<string, TeamMember[]> = {};
    for (const m of membersList) {
      if (!m.team_id) continue;
      if (!map[m.team_id]) map[m.team_id] = [];
      map[m.team_id].push(m);
    }
    return map;
  }, [membersList]);

  function handleCopyCode(teamId: string, code: string) {
    navigator.clipboard.writeText(code);
    setCopiedId(teamId);
    toast.success("Join code copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleToggleComplete(teamId: string, currentValue: boolean) {
    toggleComplete.mutate(
      { teamId, complete: !currentValue },
      {
        onSuccess: () => {
          toast.success(!currentValue ? "Team marked as complete" : "Team reopened");
        },
        onError: () => {
          toast.error("Failed to update team status");
        },
      }
    );
  }

  function toggleExpanded(teamId: string) {
    setExpandedTeams((prev) => {
      const next = new Set(prev);
      if (next.has(teamId)) {
        next.delete(teamId);
      } else {
        next.add(teamId);
      }
      return next;
    });
  }

  const columns: ColumnDef<Team, unknown>[] = useMemo(
    () => [
      {
        id: "expand",
        header: "",
        cell: ({ row }) => {
          const teamMembers = membersByTeam[row.original.id] ?? [];
          if (teamMembers.length === 0) return null;
          const isExpanded = expandedTeams.has(row.original.id);
          return (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => toggleExpanded(row.original.id)}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          );
        },
        size: 40,
      },
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Team Name" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-foreground">{row.original.name}</span>
        ),
      },
      {
        accessorKey: "join_code",
        header: "Join Code",
        cell: ({ row }) => (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() =>
                    handleCopyCode(row.original.id, row.original.join_code)
                  }
                  className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 font-mono text-xs font-medium text-foreground transition-colors hover:bg-muted/80"
                >
                  {row.original.join_code}
                  {copiedId === row.original.id ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <Copy className="h-3 w-3 text-muted-foreground" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>Click to copy</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ),
      },
      {
        id: "members",
        header: "Members",
        cell: ({ row }) => {
          const teamMembers = membersByTeam[row.original.id] ?? [];
          const max = settings?.max_team_size ?? "?";
          return (
            <span className="text-sm text-muted-foreground">
              {teamMembers.length} / {max}
            </span>
          );
        },
      },
      {
        accessorKey: "is_complete",
        header: "Status",
        cell: ({ row }) =>
          row.original.is_complete ? (
            <Badge variant="success">Complete</Badge>
          ) : (
            <Badge variant="outline">Forming</Badge>
          ),
      },
      {
        accessorKey: "created_at",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {new Date(row.original.created_at).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <Switch
            checked={row.original.is_complete}
            onCheckedChange={() =>
              handleToggleComplete(row.original.id, row.original.is_complete)
            }
          />
        ),
      },
    ],
    [membersByTeam, settings, copiedId, expandedTeams, toggleComplete]
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-10 w-full max-w-sm" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const completeCount = teamsList.filter((t) => t.is_complete).length;
  const totalMembers = membersList.length;

  return (
    <AnimatedAdminPage>
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <LayoutDashboard className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Teams
          </h1>
          <p className="text-sm text-muted-foreground">
            {teamsList.length} / {settings?.max_teams ?? "?"} teams &middot;{" "}
            {completeCount} complete &middot; {totalMembers} total members
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-accent/60 p-4">
          <p className="text-sm font-medium text-muted-foreground">Total Teams</p>
          <p className="mt-1 text-4xl font-light text-foreground">
            {teamsList.length}
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              / {settings?.max_teams ?? "?"}
            </span>
          </p>
        </div>
        <div className="rounded-xl bg-accent/60 p-4">
          <p className="text-sm font-medium text-muted-foreground">Complete</p>
          <p className="mt-1 text-4xl font-light text-foreground">
            {completeCount}
          </p>
        </div>
        <div className="rounded-xl bg-accent/60 p-4">
          <p className="text-sm font-medium text-muted-foreground">
            Team Size Range
          </p>
          <p className="mt-1 text-4xl font-light text-foreground">
            {settings?.min_team_size ?? "?"} - {settings?.max_team_size ?? "?"}
          </p>
        </div>
      </div>

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={teamsList}
        searchKey="name"
        searchPlaceholder="Search teams..."
      />

      {/* Expanded team members */}
      {teamsList
        .filter((t) => expandedTeams.has(t.id))
        .map((team) => {
          const teamMembers = membersByTeam[team.id] ?? [];
          return (
            <div
              key={`members-${team.id}`}
              className="rounded-xl bg-accent/60 p-4"
            >
              <p className="mb-2 text-sm font-medium text-foreground">
                Members of {team.name}
              </p>
              {teamMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No members yet</p>
              ) : (
                <div className="space-y-1">
                  {teamMembers.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-md bg-card px-3 py-2"
                    >
                      <div>
                        <span className="text-sm font-medium text-foreground">
                          {m.full_name || m.email}
                        </span>
                        {m.full_name && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            {m.email}
                          </span>
                        )}
                      </div>
                      <Badge
                        variant={m.is_checked_in ? "success" : "outline"}
                      >
                        {m.is_checked_in ? "Checked in" : "Not checked in"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
    </div>
    </AnimatedAdminPage>
  );
}
