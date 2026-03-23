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
import { LeaveTeamButton } from "@/components/leave-team-button";
import type { Profile, Team } from "@hatch/types";
import { Users, Shield, ChevronLeft, Mail, CheckCircle2 } from "lucide-react";
import { CopyJoinCode } from "@/components/copy-join-code";
import { AnimatedPage } from "@/components/animated-page";

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function TeamPage() {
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

  if (!p.team_id) {
    redirect("/team/create");
  }

  const { data: teamData } = await supabase
    .from("teams")
    .select("*")
    .eq("id", p.team_id)
    .single();

  const team = teamData as Team | null;

  const { data: membersData } = await supabase
    .from("profiles")
    .select("id, full_name, email, is_checked_in")
    .eq("team_id", p.team_id);

  const members = (membersData || []) as Pick<
    Profile,
    "id" | "full_name" | "email" | "is_checked_in"
  >[];

  if (!team) redirect("/team/create");

  return (
    <AnimatedPage>
      <div className="space-y-6">
        {/* Back link + header */}
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1" asChild>
            <Link href="/dashboard">
              <ChevronLeft className="h-4 w-4" />
              Back to dashboard
            </Link>
          </Button>

          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-bold tracking-tight">{team.name}</h2>
                <Badge
                  variant={team.is_complete ? "success" : "warning"}
                  className="text-xs"
                >
                  {team.is_complete ? "Complete" : "Forming"}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                {members.length} {members.length === 1 ? "member" : "members"}
              </p>
            </div>
          </div>
        </div>

        {/* Join code card */}
        <Card className="anim-card" style={{ opacity: 0 }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4" />
              Join Code
            </CardTitle>
            <CardDescription>
              Share this code with others so they can join your team
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CopyJoinCode code={team.join_code} />
          </CardContent>
        </Card>

        {/* Members card */}
        <Card className="anim-card" style={{ opacity: 0 }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4" />
              Members ({members.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {members.map((member, index) => (
                <div key={member.id}>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                          {getInitials(member.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium">
                            {member.full_name || "Unnamed"}
                          </p>
                          {member.id === team.created_by && (
                            <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                              Creator
                            </Badge>
                          )}
                        </div>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {member.email}
                        </p>
                      </div>
                    </div>
                    <Badge variant={member.is_checked_in ? "success" : "secondary"}>
                      {member.is_checked_in ? (
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Checked in
                        </span>
                      ) : (
                        "Not checked in"
                      )}
                    </Badge>
                  </div>
                  {index < members.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Leave team */}
        {!team.is_complete && (
          <div className="anim-card flex justify-end" style={{ opacity: 0 }}>
            <LeaveTeamButton />
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
