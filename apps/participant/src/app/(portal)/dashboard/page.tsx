import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  Avatar,
  AvatarFallback,
  Separator,
} from "@hatch/ui";
import type { Profile, Team, HackathonSettings } from "@hatch/types";
import {
  CheckCircle2,
  XCircle,
  Users,
  Plus,
  Link2,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { AnimatedDashboard } from "@/components/animated-dashboard";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const p = profile as Profile | null;
  if (!p) redirect("/login");

  const { data: settings } = await supabase
    .from("hackathon_settings")
    .select("*")
    .eq("id", 1)
    .single();

  const s = settings as HackathonSettings | null;

  let team: Team | null = null;
  let memberCount = 0;
  if (p.team_id) {
    const { data: teamData } = await supabase
      .from("teams")
      .select("*")
      .eq("id", p.team_id)
      .single();
    team = teamData as Team | null;

    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("team_id", p.team_id);
    memberCount = count || 0;
  }

  function getInitials(name: string | null): string {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }

  return (
    <AnimatedDashboard>
      <div className="space-y-8">
        {/* Welcome section */}
        <div className="dash-welcome flex items-start justify-between" style={{ opacity: 0 }}>
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight">
              Welcome back, {p.full_name || "Hacker"}!
            </h2>
            <p className="text-muted-foreground">
              {s?.hackathon_name || "Hackathon"} Portal
            </p>
          </div>
          <Avatar className="hidden h-12 w-12 sm:flex">
            <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
              {getInitials(p.full_name)}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Stats cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Check-in status */}
          <Card className="dash-stat" style={{ opacity: 0 }}>
            <div className="flex items-center gap-4 p-5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  p.is_checked_in
                    ? "border-primary/20 bg-primary/10 text-foreground"
                    : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {p.is_checked_in ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <XCircle className="h-6 w-6" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted-foreground">
                  Check-in Status
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <p className="text-lg font-semibold">
                    {p.is_checked_in ? "Checked In" : "Not Checked In"}
                  </p>
                  <Badge variant={p.is_checked_in ? "success" : "secondary"}>
                    {p.is_checked_in ? "Active" : "Pending"}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Team status */}
          <Card className="dash-stat" style={{ opacity: 0 }}>
            <div className="flex items-center gap-4 p-5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  team
                    ? "border-primary/20 bg-primary/10 text-foreground"
                    : "border-border bg-muted text-muted-foreground"
                }`}
              >
                <Users className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted-foreground">
                  Team Status
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <p className="truncate text-lg font-semibold">
                    {team ? team.name : "No Team"}
                  </p>
                  {team && (
                    <Badge variant={team.is_complete ? "success" : "warning"}>
                      {team.is_complete ? "Complete" : "Forming"}
                    </Badge>
                  )}
                </div>
                {team && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {memberCount} {memberCount === 1 ? "member" : "members"}
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Team card */}
        <Card className="dash-team" style={{ opacity: 0 }}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Your Team
                </CardTitle>
                <CardDescription className="mt-1">
                  {team
                    ? "View and manage your team"
                    : "Create or join a team to get started"}
                </CardDescription>
              </div>
              {team && (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/team">
                    View team
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {team ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Team name</span>
                  <span className="text-sm font-medium">{team.name}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Members</span>
                  <span className="text-sm font-medium">{memberCount}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Join code</span>
                  <code className="rounded-lg bg-accent px-2 py-0.5 font-mono text-sm font-semibold tracking-wider">
                    {team.join_code}
                  </code>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-muted">
                  <Sparkles className="h-7 w-7 text-muted-foreground" />
                </div>
                <p className="mb-4 text-sm text-muted-foreground">
                  You&apos;re not on a team yet. Create a new team or join an
                  existing one.
                </p>
                <div className="flex gap-3">
                  <Button asChild>
                    <Link href="/team/create">
                      <Plus className="mr-1 h-4 w-4" />
                      Create team
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/team/join">
                      <Link2 className="mr-1 h-4 w-4" />
                      Join team
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AnimatedDashboard>
  );
}
