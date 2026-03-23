"use client";

import { useState, useEffect } from "react";
import { AnimatedAdminPage } from "@/components/animated-admin-page";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Separator,
  Skeleton,
  Switch,
  toast,
} from "@hatch/ui";
import { Settings, Save } from "lucide-react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import type { HackathonSettings } from "@hatch/types";

export default function SettingsPage() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const [form, setForm] = useState<HackathonSettings | null>(null);

  // Sync form state when settings load
  useEffect(() => {
    if (settings && !form) {
      setForm(settings as HackathonSettings);
    }
  }, [settings, form]);

  function handleSave() {
    if (!form) return;

    updateSettings.mutate(
      {
        hackathon_name: form.hackathon_name,
        portal_active: form.portal_active,
        portal_active_from: form.portal_active_from,
        portal_active_until: form.portal_active_until,
        max_signups: form.max_signups,
        max_teams: form.max_teams,
        min_team_size: form.min_team_size,
        max_team_size: form.max_team_size,
      },
      {
        onSuccess: () => {
          toast.success("Settings saved successfully");
        },
        onError: (error) => {
          toast.error(`Failed to save settings: ${(error as Error).message}`);
        },
      }
    );
  }

  if (isLoading || !form) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-lg" />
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
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure your hackathon event
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* General */}
        <Card>
          <CardHeader>
            <CardTitle>General</CardTitle>
            <CardDescription>Basic hackathon information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hackathonName">Hackathon Name</Label>
              <Input
                id="hackathonName"
                value={form.hackathon_name}
                onChange={(e) =>
                  setForm({ ...form, hackathon_name: e.target.value })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Portal Access */}
        <Card>
          <CardHeader>
            <CardTitle>Portal Access</CardTitle>
            <CardDescription>
              Control when participants can register
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Portal Active</Label>
                <p className="text-xs text-muted-foreground">
                  Enable or disable registration portal
                </p>
              </div>
              <Switch
                checked={form.portal_active}
                onCheckedChange={(checked) =>
                  setForm({ ...form, portal_active: checked })
                }
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="activeFrom">Active From (optional)</Label>
              <Input
                id="activeFrom"
                type="datetime-local"
                value={form.portal_active_from?.slice(0, 16) || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    portal_active_from: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="activeUntil">Active Until (optional)</Label>
              <Input
                id="activeUntil"
                type="datetime-local"
                value={form.portal_active_until?.slice(0, 16) || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    portal_active_until: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Capacity Limits */}
        <Card>
          <CardHeader>
            <CardTitle>Capacity Limits</CardTitle>
            <CardDescription>
              Set maximum signups and team count
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="maxSignups">Max Signups</Label>
              <Input
                id="maxSignups"
                type="number"
                min={1}
                value={form.max_signups}
                onChange={(e) =>
                  setForm({
                    ...form,
                    max_signups: parseInt(e.target.value) || 1,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxTeams">Max Teams</Label>
              <Input
                id="maxTeams"
                type="number"
                min={1}
                value={form.max_teams}
                onChange={(e) =>
                  setForm({
                    ...form,
                    max_teams: parseInt(e.target.value) || 1,
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Team Size */}
        <Card>
          <CardHeader>
            <CardTitle>Team Size Rules</CardTitle>
            <CardDescription>
              Define minimum and maximum team members
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="minTeamSize">Minimum Team Size</Label>
              <Input
                id="minTeamSize"
                type="number"
                min={1}
                value={form.min_team_size}
                onChange={(e) =>
                  setForm({
                    ...form,
                    min_team_size: parseInt(e.target.value) || 1,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxTeamSize">Maximum Team Size</Label>
              <Input
                id="maxTeamSize"
                type="number"
                min={1}
                value={form.max_team_size}
                onChange={(e) =>
                  setForm({
                    ...form,
                    max_team_size: parseInt(e.target.value) || 1,
                  })
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={updateSettings.isPending}
          size="lg"
        >
          <Save className="mr-2 h-4 w-4" />
          {updateSettings.isPending ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
    </AnimatedAdminPage>
  );
}
