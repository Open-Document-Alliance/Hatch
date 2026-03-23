"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Input, Label, Separator, SectionHeader, ErrorBanner } from "@hatch/ui";
import { PortalStatusDot } from "@/components/portal-status-dot";
import { loginSchema } from "@hatch/types";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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

    router.push("/dashboard");
    router.refresh();
  }

  async function handleOAuth(provider: "google" | "github") {
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <div ref={formRef} className="space-y-5 text-foreground sm:space-y-6">
      <div className="form-item" style={{ opacity: 0 }}>
        <SectionHeader
          label="Session / Login"
          title="Enter"
          description="Sign in to continue to your event workspace."
          trailing={<PortalStatusDot />}
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {error && (
          <ErrorBanner className="animate-in slide-in-from-top-2 fade-in">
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
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-11"
              required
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
            />
          </div>
        </div>

        <div className="form-item" style={{ opacity: 0 }}>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Authorizing..." : "Enter portal"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </form>

      <div className="form-item flex items-center gap-4" style={{ opacity: 0 }}>
        <Separator className="flex-1" />
        <span className="text-xs font-medium text-muted-foreground">
          Alternate auth
        </span>
        <Separator className="flex-1" />
      </div>

      <div className="form-item" style={{ opacity: 0 }}>
        <SocialAuthButtons onSelect={handleOAuth} />
      </div>

      <p className="form-item text-center text-sm text-muted-foreground" style={{ opacity: 0 }}>
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
