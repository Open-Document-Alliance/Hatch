"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, LockKeyhole, Mail, ShieldCheck, User } from "lucide-react";
import { Button, Input, Label, SectionHeader, ErrorBanner } from "@hatch/ui";
import { bootstrapAdminSchema } from "@hatch/types";

export default function AdminSetupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    hackathon_name: "",
    full_name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const parsed = bootstrapAdminSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.errors[0]?.message ?? "Invalid setup details.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to initialize this deployment.");
      }

      router.push("/login?setup=complete");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to initialize this deployment."
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5 text-foreground sm:space-y-6">
      <SectionHeader
        label="Deployment / First Run"
        title="Initialize"
        description="Create the first event and bootstrap the first admin account. The participant portal stays locked until this is complete."
        trailing={
          <span className="text-[11px] text-muted-foreground">
            Setup
          </span>
        }
        className="max-w-md [&>p:last-child]:max-w-md"
      />

      <div className="grid gap-3 border border-border bg-accent/40 p-4 text-xs text-muted-foreground sm:grid-cols-3">
        <div className="space-y-1">
          <p className="text-muted-foreground/70">Step 1</p>
          <p>Name the event.</p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground/70">Step 2</p>
          <p>Create the first admin.</p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground/70">Step 3</p>
          <p>Invite more admins after sign-in.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {error && (
          <ErrorBanner>{error}</ErrorBanner>
        )}

        <div className="space-y-2">
          <Label htmlFor="hackathon_name">Hackathon Name</Label>
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="hackathon_name"
              value={form.hackathon_name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  hackathon_name: event.target.value,
                }))
              }
              placeholder="Hatch 2026"
              className="pl-11"
              required
              autoFocus
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="full_name">First Admin Name</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="full_name"
                value={form.full_name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    full_name: event.target.value,
                  }))
                }
                placeholder="Alex Admin"
                className="pl-11"
                required
                autoComplete="name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Admin Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                placeholder="admin@example.com"
                className="pl-11"
                required
                autoComplete="email"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Admin Password</Label>
            <span className="text-xs text-muted-foreground">
              8+ characters
            </span>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              placeholder="Create a secure password"
              className="pl-11"
              required
              autoComplete="new-password"
            />
          </div>
        </div>

        <div className="border border-border px-4 py-3 text-xs text-muted-foreground">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <p>
              This first admin can later promote other people to admin access
              from the admin portal.
            </p>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Initializing..." : "Initialize deployment"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  );
}
