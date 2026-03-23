"use client";

import { Suspense, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, Label, SectionHeader, ErrorBanner } from "@hatch/ui";
import { loginSchema } from "@hatch/types";
import { createClient } from "@/lib/supabase-browser";
import { AlertCircle, ArrowRight, LockKeyhole, Mail } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function AdminLoginPageWrapper() {
  return (
    <Suspense>
      <AdminLoginPage />
    </Suspense>
  );
}

function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    searchParams.get("error") === "not_admin"
      ? "This account does not have admin access."
      : ""
  );
  const setupComplete = searchParams.get("setup") === "complete";
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!formRef.current) return;
      const items = formRef.current.querySelectorAll(".form-item");
      gsap.fromTo(
        items,
        { opacity: 0, y: 16, x: -8 },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: 0.5,
          stagger: 0.07,
          delay: 0.25,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    },
    { scope: formRef }
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }

    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/participants");
    router.refresh();
  }

  return (
    <div ref={formRef} className="space-y-5 text-foreground sm:space-y-6">
      <div className="form-item" style={{ opacity: 0 }}>
        <SectionHeader
          label="Session / Admin Login"
          title="Enter"
          description="Sign in to manage participants, teams, check-in, and timing."
          trailing={
            <span className="relative text-[11px] text-muted-foreground">
              <span className="absolute -left-2.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 animate-pulse bg-amber-500" />
              Ops
            </span>
          }
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {setupComplete && !error && (
          <ErrorBanner icon={<AlertCircle className="h-4 w-4" />}>
            Deployment initialized. Sign in with the admin account you just created.
          </ErrorBanner>
        )}

        {error && (
          <ErrorBanner icon={<AlertCircle className="h-4 w-4" />}>
            {error}
          </ErrorBanner>
        )}

        <div className="form-item space-y-2" style={{ opacity: 0 }}>
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-11"
              required
              autoComplete="email"
              autoFocus
            />
          </div>
        </div>

        <div className="form-item space-y-2" style={{ opacity: 0 }}>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <span className="text-xs text-muted-foreground">
              Secure field
            </span>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              placeholder="your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-11"
              required
              autoComplete="current-password"
            />
          </div>
        </div>

        <div className="form-item" style={{ opacity: 0 }}>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Authorizing..." : "Enter admin"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </form>
    </div>
  );
}
