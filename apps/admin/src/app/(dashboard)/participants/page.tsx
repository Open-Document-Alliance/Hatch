"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import {
  Badge,
  Button,
  DataTable,
  DataTableColumnHeader,
  Input,
  Label,
  Skeleton,
  Switch,
  toast,
} from "@hatch/ui";
import { createAdminSchema, type CustomField, type CustomFieldResponse, type Profile } from "@hatch/types";
import { Shield, UserPlus, Users } from "lucide-react";
import {
  useCheckInMutation,
  useCreateAdminMutation,
  useCurrentAdminUser,
  useCustomFieldResponses,
  useCustomFields,
  useParticipants,
  useRoleMutation,
} from "@/hooks/use-participants";
import { AnimatedAdminPage } from "@/components/animated-admin-page";

export default function ParticipantsPage() {
  const { data: participants, isLoading: loadingParticipants } = useParticipants();
  const { data: currentUser } = useCurrentAdminUser();
  const { data: customFields, isLoading: loadingFields } = useCustomFields();
  const { data: responses, isLoading: loadingResponses } = useCustomFieldResponses();
  const checkInMutation = useCheckInMutation();
  const roleMutation = useRoleMutation();
  const createAdminMutation = useCreateAdminMutation();

  const [adminForm, setAdminForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const isLoading = loadingParticipants || loadingFields || loadingResponses;

  const peopleList = useMemo(
    () => (participants ?? []) as Profile[],
    [participants]
  );

  const activeFields = useMemo(
    () => (customFields ?? []) as CustomField[],
    [customFields]
  );

  const responseMap = useMemo(() => {
    const map: Record<string, Record<string, CustomFieldResponse>> = {};
    for (const response of (responses ?? []) as CustomFieldResponse[]) {
      if (!map[response.profile_id]) map[response.profile_id] = {};
      map[response.profile_id][response.field_id] = response;
    }
    return map;
  }, [responses]);

  function getDisplayValue(profileId: string, field: CustomField): string {
    const response = responseMap[profileId]?.[field.id];
    if (!response) return "\u2014";
    if (field.field_type === "text") return response.value || "\u2014";
    if (field.field_type === "multiselect") {
      const options = response.selected_options || [];
      return options.length > 0 ? options.join(", ") : "\u2014";
    }
    return "\u2014";
  }

  function handleCheckInToggle(profileId: string, currentValue: boolean) {
    checkInMutation.mutate(
      { profileId, checked: !currentValue },
      {
        onSuccess: () => {
          toast.success(!currentValue ? "Checked in successfully" : "Checked out successfully");
        },
        onError: () => {
          toast.error("Failed to update check-in status");
        },
      }
    );
  }

  function handleRoleToggle(profile: Profile) {
    const nextRole = profile.role === "admin" ? "participant" : "admin";
    roleMutation.mutate(
      { profileId: profile.id, role: nextRole },
      {
        onSuccess: () => {
          toast.success(
            nextRole === "admin"
              ? "Admin access granted"
              : "Admin access removed"
          );
        },
        onError: (error) => {
          toast.error((error as Error).message || "Failed to update admin access");
        },
      }
    );
  }

  function handleCreateAdmin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createAdminSchema.safeParse(adminForm);

    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Invalid admin details");
      return;
    }

    createAdminMutation.mutate(parsed.data, {
      onSuccess: () => {
        toast.success("New admin account created");
        setAdminForm({
          full_name: "",
          email: "",
          password: "",
        });
      },
      onError: (error) => {
        toast.error((error as Error).message || "Failed to create admin account");
      },
    });
  }

  const columns: ColumnDef<Profile, unknown>[] = useMemo(() => {
    const base: ColumnDef<Profile, unknown>[] = [
      {
        accessorKey: "full_name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.full_name || "\u2014"}
          </span>
        ),
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.email}</span>
        ),
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) =>
          row.original.role === "admin" ? (
            <Badge variant="default">Admin</Badge>
          ) : (
            <Badge variant="outline">Participant</Badge>
          ),
      },
      {
        accessorKey: "team_id",
        header: "Team",
        cell: ({ row }) =>
          row.original.role === "admin" ? (
            <Badge variant="outline">Staff</Badge>
          ) : row.original.team_id ? (
            <Badge variant="secondary">On team</Badge>
          ) : (
            <Badge variant="outline">No team</Badge>
          ),
      },
    ];

    for (const field of activeFields) {
      base.push({
        id: `field_${field.id}`,
        header: field.label,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {getDisplayValue(row.original.id, field)}
          </span>
        ),
      });
    }

    base.push(
      {
        accessorKey: "is_checked_in",
        header: "Check-in",
        cell: ({ row }) =>
          row.original.role === "admin" ? (
            <span className="text-xs text-muted-foreground">
              N/A
            </span>
          ) : (
            <Switch
              checked={row.original.is_checked_in}
              disabled={checkInMutation.isPending}
              onCheckedChange={() =>
                handleCheckInToggle(row.original.id, row.original.is_checked_in)
              }
            />
          ),
      },
      {
        id: "admin_access",
        header: "Admin Access",
        cell: ({ row }) => {
          const isCurrentUser = currentUser?.id === row.original.id;
          return isCurrentUser ? (
            <span className="text-xs text-muted-foreground">
              Current
            </span>
          ) : (
            <Switch
              checked={row.original.role === "admin"}
              disabled={roleMutation.isPending}
              onCheckedChange={() => handleRoleToggle(row.original)}
            />
          );
        },
      },
      {
        accessorKey: "created_at",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Registered" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {new Date(row.original.created_at).toLocaleDateString()}
          </span>
        ),
      }
    );

    return base;
  }, [
    activeFields,
    checkInMutation.isPending,
    currentUser?.id,
    responseMap,
    roleMutation.isPending,
  ]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-44 w-full rounded-lg" />
        <Skeleton className="h-10 w-full max-w-sm rounded-lg" />
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const participantCount = peopleList.filter((person) => person.role === "participant").length;
  const adminCount = peopleList.filter((person) => person.role === "admin").length;
  const checkedInCount = peopleList.filter(
    (person) => person.role === "participant" && person.is_checked_in
  ).length;

  return (
    <AnimatedAdminPage>
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
          <Users className="h-5 w-5 text-muted-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            People
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage participants, check-in state, and admin access.
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="stat-card rounded-xl bg-accent/60 p-5" style={{ opacity: 0 }}>
          <p className="text-xs text-muted-foreground">
            Participants
          </p>
          <p className="mt-2 text-4xl font-light text-foreground">
            {participantCount}
          </p>
        </div>
        <div className="stat-card rounded-xl bg-accent/60 p-5" style={{ opacity: 0 }}>
          <p className="text-xs text-muted-foreground">
            Admins
          </p>
          <p className="mt-2 flex items-center gap-2 text-4xl font-light text-foreground">
            {adminCount}
            <Shield className="h-5 w-5 text-muted-foreground" />
          </p>
        </div>
        <div className="stat-card rounded-xl bg-accent/60 p-5" style={{ opacity: 0 }}>
          <p className="text-xs text-muted-foreground">
            Checked In
          </p>
          <p className="mt-2 text-4xl font-light text-foreground">
            {checkedInCount}
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h2 className="font-sans text-lg font-semibold leading-normal text-foreground">
              Create Admin Account
            </h2>
            <p className="text-sm text-muted-foreground">
              Add another organizer without opening participant registration.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateAdmin} className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            id="new-admin-name"
            value={adminForm.full_name}
            onChange={(event) =>
              setAdminForm((current) => ({
                ...current,
                full_name: event.target.value,
              }))
            }
            placeholder="Full name"
            autoComplete="name"
            className="lg:flex-1"
          />
          <Input
            id="new-admin-email"
            type="email"
            value={adminForm.email}
            onChange={(event) =>
              setAdminForm((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
            placeholder="Email address"
            autoComplete="email"
            className="lg:flex-1"
          />
          <Input
            id="new-admin-password"
            type="password"
            value={adminForm.password}
            onChange={(event) =>
              setAdminForm((current) => ({
                ...current,
                password: event.target.value,
              }))
            }
            placeholder="Temporary password"
            autoComplete="new-password"
            className="lg:flex-1"
          />
          <Button type="submit" disabled={createAdminMutation.isPending} className="shrink-0">
            {createAdminMutation.isPending ? "Creating..." : "Add admin"}
          </Button>
        </form>
      </section>

      <div className="content-card" style={{ opacity: 0 }}>
        <DataTable
          columns={columns}
          data={peopleList}
          searchPlaceholder="Search by name, email..."
        />
      </div>
    </div>
    </AnimatedAdminPage>
  );
}
