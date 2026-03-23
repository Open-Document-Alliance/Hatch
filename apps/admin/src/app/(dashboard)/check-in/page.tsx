"use client";

import { useState, useMemo } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Skeleton,
  Switch,
  toast,
} from "@hatch/ui";
import { ListChecks, Search, UserCheck, UserX } from "lucide-react";
import {
  useParticipants,
  useCustomFields,
  useCustomFieldResponses,
  useCheckInMutation,
} from "@/hooks/use-participants";
import type { Profile, CustomField, CustomFieldResponse } from "@hatch/types";
import { AnimatedAdminPage } from "@/components/animated-admin-page";

export default function CheckInPage() {
  const { data: participants, isLoading: loadingParticipants } = useParticipants();
  const { data: customFields, isLoading: loadingFields } = useCustomFields();
  const { data: responses, isLoading: loadingResponses } = useCustomFieldResponses();
  const checkInMutation = useCheckInMutation();

  const [search, setSearch] = useState("");

  const isLoading = loadingParticipants || loadingFields || loadingResponses;

  const participantsList = useMemo(
    () =>
      ((participants ?? []) as Profile[]).filter(
        (p) => p.role === "participant"
      ),
    [participants]
  );

  const activeFields = useMemo(
    () => (customFields ?? []) as CustomField[],
    [customFields]
  );

  const responseMap = useMemo(() => {
    const map: Record<string, Record<string, CustomFieldResponse>> = {};
    for (const r of (responses ?? []) as CustomFieldResponse[]) {
      if (!map[r.profile_id]) map[r.profile_id] = {};
      map[r.profile_id][r.field_id] = r;
    }
    return map;
  }, [responses]);

  function getCompactValue(profileId: string, field: CustomField): string {
    const resp = responseMap[profileId]?.[field.id];
    if (!resp) return "";
    if (field.field_type === "text") return resp.value || "";
    if (field.field_type === "multiselect") {
      return (resp.selected_options || []).join(", ");
    }
    return "";
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return participantsList;
    const q = search.toLowerCase();
    return participantsList.filter(
      (p) =>
        (p.full_name || "").toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
    );
  }, [participantsList, search]);

  function handleCheckInToggle(profileId: string, currentValue: boolean) {
    checkInMutation.mutate(
      { profileId, checked: !currentValue },
      {
        onSuccess: () => {
          toast.success(
            !currentValue ? "Checked in successfully" : "Checked out successfully"
          );
        },
        onError: () => {
          toast.error("Failed to update check-in status");
        },
      }
    );
  }

  const checkedInCount = participantsList.filter((p) => p.is_checked_in).length;
  const totalCount = participantsList.length;
  const percentage = totalCount > 0 ? Math.round((checkedInCount / totalCount) * 100) : 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <AnimatedAdminPage>
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <ListChecks className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Check-in
          </h1>
          <p className="text-sm text-muted-foreground">
            Quick check-in for event entrance
          </p>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="stat-card rounded-xl bg-accent/60 p-4" style={{ opacity: 0 }}>
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-foreground" />
            <p className="text-sm font-medium text-muted-foreground">Checked In</p>
          </div>
          <p className="mt-1 text-4xl font-light text-foreground">{checkedInCount}</p>
        </div>
        <div className="stat-card rounded-xl bg-accent/60 p-4" style={{ opacity: 0 }}>
          <div className="flex items-center gap-2">
            <UserX className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">Not Here Yet</p>
          </div>
          <p className="mt-1 text-4xl font-light text-foreground">
            {totalCount - checkedInCount}
          </p>
        </div>
        <div className="stat-card rounded-xl bg-accent/60 p-4" style={{ opacity: 0 }}>
          <p className="text-sm font-medium text-muted-foreground">Progress</p>
          <p className="mt-1 text-4xl font-light text-foreground">{percentage}%</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-12 pl-10 text-base"
        />
      </div>

      {/* Participant Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card>
            <div className="px-6 py-12 text-center">
              <p className="text-muted-foreground">
                {search ? "No matches found" : "No participants registered"}
              </p>
            </div>
          </Card>
        ) : (
          filtered.map((p) => {
            const fieldBadges = activeFields
              .map((field) => {
                const val = getCompactValue(p.id, field);
                return val ? { label: field.label, value: val } : null;
              })
              .filter(Boolean) as { label: string; value: string }[];

            return (
              <Card
                key={p.id}
                className={
                  p.is_checked_in
                    ? "bg-foreground/[0.03]"
                    : ""
                }
              >
                <div className="flex items-center justify-between p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-base font-semibold text-foreground">
                        {p.full_name || "\u2014"}
                      </p>
                      <Badge
                        variant={p.is_checked_in ? "success" : "outline"}
                      >
                        {p.is_checked_in ? "Checked in" : "Not here"}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {p.email}
                    </p>
                    {fieldBadges.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {fieldBadges.map((fb) => (
                          <Badge
                            key={fb.label}
                            variant="secondary"
                            className="text-xs"
                          >
                            {fb.label}: {fb.value}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="ml-4 shrink-0">
                    <Switch
                      checked={p.is_checked_in}
                      onCheckedChange={() =>
                        handleCheckInToggle(p.id, p.is_checked_in)
                      }
                      className="scale-125"
                    />
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
    </AnimatedAdminPage>
  );
}
