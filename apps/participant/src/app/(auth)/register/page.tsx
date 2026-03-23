"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Input, Label, Checkbox, Separator, SectionHeader, ErrorBanner } from "@hatch/ui";
import { PortalStatusDot } from "@/components/portal-status-dot";
import { registerSchema } from "@hatch/types";
import type { CustomField } from "@hatch/types";
import { createClient } from "@/lib/supabase-browser";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [customSelections, setCustomSelections] = useState<
    Record<string, string[]>
  >({});

  const { data: customFields = [] } = useQuery({
    queryKey: ["custom-fields"],
    queryFn: async () => {
      const { data } = await supabase
        .from("custom_fields")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");

      return (data as unknown as CustomField[]) ?? [];
    },
  });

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

  function toggleOption(fieldId: string, option: string) {
    setCustomSelections((prev) => {
      const current = prev[fieldId] ?? [];
      const next = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option];
      return { ...prev, [fieldId]: next };
    });
  }

  function validateCustomFields(): string | null {
    for (const field of customFields) {
      if (!field.required) continue;
      if (field.field_type === "text" && !customValues[field.id]?.trim()) {
        return `${field.label} is required`;
      }
      if (
        field.field_type === "multiselect" &&
        !customSelections[field.id]?.length
      ) {
        return `${field.label} is required`;
      }
    }
    return null;
  }

  async function saveCustomFieldResponses(profileId: string) {
    if (customFields.length === 0) return;

    for (const field of customFields) {
      const value =
        field.field_type === "text" ? (customValues[field.id] ?? "") : "";
      const selectedOptions =
        field.field_type === "multiselect"
          ? (customSelections[field.id] ?? [])
          : [];

      await supabase.from("custom_field_responses").upsert(
        {
          profile_id: profileId,
          field_id: field.id,
          value,
          selected_options: selectedOptions,
        },
        { onConflict: "profile_id,field_id" }
      );
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = registerSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }

    const customError = validateCustomFields();
    if (customError) {
      setError(customError);
      return;
    }

    setLoading(true);
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await saveCustomFieldResponses(user.id);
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
          label="Session / Register"
          title="Enroll"
          description="Create your participant account and enter the event system."
          trailing={<PortalStatusDot />}
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {error && (
          <ErrorBanner icon={<AlertCircle className="h-4 w-4" />}>
            {error}
          </ErrorBanner>
        )}

        <div className="form-item space-y-2" style={{ opacity: 0 }}>
          <Label htmlFor="fullName">Full name</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="fullName"
              type="text"
              placeholder="jane doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="pl-11"
              required
            />
          </div>
        </div>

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
            />
          </div>
        </div>

        <div className="form-item space-y-2" style={{ opacity: 0 }}>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <span className="text-xs text-muted-foreground">
              Minimum 8 chars
            </span>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              placeholder="create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-11"
              required
            />
          </div>
        </div>

        {customFields.length > 0 && (
          <div className="form-item space-y-4 border border-input bg-accent p-4" style={{ opacity: 0 }}>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Registration details
              </p>
              <p className="text-sm text-muted-foreground">
                A few extra answers help organisers prepare your experience.
              </p>
            </div>

            <Separator />

            {customFields.map((field) => (
              <div key={field.id} className="space-y-2">
                {field.field_type === "text" && (
                  <>
                    <Label htmlFor={`custom-${field.id}`}>
                      {field.label}
                      {field.required && (
                        <span className="ml-1 text-foreground">*</span>
                      )}
                    </Label>
                    {field.description && (
                      <p className="text-sm text-muted-foreground">
                        {field.description}
                      </p>
                    )}
                    <Input
                      id={`custom-${field.id}`}
                      type="text"
                      placeholder={field.description || ""}
                      value={customValues[field.id] ?? ""}
                      onChange={(e) =>
                        setCustomValues((prev) => ({
                          ...prev,
                          [field.id]: e.target.value,
                        }))
                      }
                    />
                  </>
                )}

                {field.field_type === "multiselect" && (
                  <fieldset className="space-y-3">
                    <legend className="text-xs font-medium text-muted-foreground">
                      {field.label}
                      {field.required && (
                        <span className="ml-1 text-foreground">*</span>
                      )}
                    </legend>
                    {field.description && (
                      <p className="text-sm text-muted-foreground">
                        {field.description}
                      </p>
                    )}
                    <div className="grid gap-2 sm:grid-cols-2">
                      {field.options.map((option) => (
                        <label
                          key={option}
                          className="flex cursor-pointer items-center gap-3 border border-input bg-card px-3 py-3 text-sm text-foreground transition-all duration-200 hover:border-primary hover:bg-accent"
                        >
                          <Checkbox
                            checked={
                              customSelections[field.id]?.includes(option) ??
                              false
                            }
                            onCheckedChange={() =>
                              toggleOption(field.id, option)
                            }
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="form-item" style={{ opacity: 0 }}>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Writing record..." : "Create account"}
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
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
