"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Button,
  Input,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Separator,
  toast,
} from "@hatch/ui";
import { joinTeamSchema } from "@hatch/types";
import { createClient } from "@/lib/supabase-browser";
import { Link2, AlertCircle, Plus } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function JoinTeamPage() {
  const router = useRouter();
  const supabase = createClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const card = containerRef.current.querySelector(".join-card");
      if (!card) return;

      gsap.fromTo(
        card,
        { opacity: 0, y: 32, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "power3.out" }
      );

      // Icon bounce
      const icon = containerRef.current.querySelector(".card-icon");
      if (icon) {
        gsap.fromTo(
          icon,
          { scale: 0, rotation: 15 },
          { scale: 1, rotation: 0, duration: 0.5, delay: 0.3, ease: "back.out(2)" }
        );
      }

      // Form items stagger
      const items = containerRef.current.querySelectorAll(".form-item");
      gsap.fromTo(
        items,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, delay: 0.35, ease: "power2.out" }
      );
    },
    { scope: containerRef }
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = joinTeamSchema.safeParse({ code });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }

    setLoading(true);

    const { error: rpcError } = await supabase.rpc("join_team", {
      code: parsed.data.code,
    });

    if (rpcError) {
      setError(rpcError.message);
      setLoading(false);
      return;
    }

    toast.success("Successfully joined the team!");
    router.push("/team");
    router.refresh();
  }

  return (
    <div ref={containerRef} className="mx-auto max-w-md">
      <Card className="join-card border-0 shadow-lg" style={{ opacity: 0 }}>
        <CardHeader className="space-y-3 pb-6 text-center">
          <div className="card-icon mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-accent" style={{ transform: "scale(0)" }}>
            <Link2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">Join a team</CardTitle>
            <CardDescription className="mt-1">
              Enter the 6-character code shared by your team
            </CardDescription>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="form-item space-y-2" style={{ opacity: 0 }}>
              <Label htmlFor="code">Join code</Label>
              <Input
                id="code"
                placeholder="ABC123"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="h-14 text-center font-mono text-2xl font-bold tracking-[0.3em]"
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-3 pt-2">
            <div className="form-item w-full" style={{ opacity: 0 }}>
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={loading}
              >
                {loading ? "Joining..." : "Join team"}
              </Button>
            </div>

            <div className="form-item flex w-full items-center gap-3" style={{ opacity: 0 }}>
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or</span>
              <Separator className="flex-1" />
            </div>

            <div className="form-item w-full" style={{ opacity: 0 }}>
              <Button variant="outline" className="w-full gap-2" asChild>
                <Link href="/team/create">
                  <Plus className="h-4 w-4" />
                  Create a new team
                </Link>
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
