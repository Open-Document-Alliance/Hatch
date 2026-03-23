import Link from "next/link";
import { Button } from "@hatch/ui";
import { createClient } from "@/lib/supabase-server";
import { AnimatedClosed } from "@/components/animated-closed";

export default async function ClosedPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("hackathon_settings")
    .select("is_initialized, portal_active, hackathon_name")
    .eq("id", 1)
    .single();

  const isInitialized = settings?.is_initialized ?? false;
  const eventName = settings?.hackathon_name?.trim() || "Hatch";
  const eyebrow = isInitialized ? "Portal / Closed" : "Deployment / Pending";
  const title = isInitialized
    ? "Registration is currently closed"
    : "This event is not live yet";
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL;
  const description = isInitialized
    ? "The organizer has initialized the event, but participant access is still locked. Registration opens once the portal is enabled."
    : "An organizer still needs to initialize this deployment with the first event and admin account before participants can enter.";

  return (
    <AnimatedClosed>
      <main className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 py-8">
        <div className="pointer-events-none absolute inset-0">
          <div className="closed-line absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="closed-line absolute inset-x-0 bottom-0 h-px origin-right bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="closed-bg-text absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block" style={{ opacity: 0 }}>
            <div className="text-[14rem] font-semibold tracking-tight leading-none text-foreground/[0.05]">
              {isInitialized ? "CLOSED" : "LOCKED"}
            </div>
          </div>
        </div>

        <section className="closed-card relative z-10 w-full max-w-2xl rounded-lg bg-card p-6 text-foreground sm:p-8" style={{ opacity: 0 }}>
          <div className="closed-section flex items-center justify-between gap-4 border-b border-border/40 pb-4" style={{ opacity: 0 }}>
            <p className="text-xs text-muted-foreground">
              {eventName} / Participant Portal
            </p>
            <span className="text-xs text-muted-foreground">
              {isInitialized ? "Standby" : "Locked"}
            </span>
          </div>

          <div className="grid gap-8 pt-6 md:grid-cols-[1.1fr_0.9fr] md:items-end">
            <div className="closed-section space-y-4" style={{ opacity: 0 }}>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  {eyebrow}
                </p>
                <h1 className="text-2xl font-semibold tracking-tight leading-none">
                  {isInitialized ? "Hold" : "Await"}
                </h1>
              </div>
              <p className="max-w-xl text-base leading-7 text-muted-foreground">
                {description}
              </p>
            </div>

            <div className="closed-section space-y-3 rounded-lg bg-accent/60 p-4" style={{ opacity: 0 }}>
              <p className="text-xs text-muted-foreground">
                Status
              </p>
              <p className="text-xl font-semibold text-foreground">
                {title}
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                {isInitialized
                  ? "If you already have an account, access becomes available when the organizer opens the portal."
                  : "If you are the organizer, use the admin portal to initialize the event and create the first admin account."}
              </p>
            </div>
          </div>

          <div className="closed-section mt-8 flex flex-col gap-3 border-t border-border/40 pt-5 sm:flex-row sm:items-center sm:justify-between" style={{ opacity: 0 }}>
            <p className="text-xs text-muted-foreground">
              Powered by Hatch
            </p>
            {!isInitialized && adminUrl && (
              <Button asChild variant="outline" size="sm">
                <Link href={adminUrl}>
                  Organizer setup
                </Link>
              </Button>
            )}
          </div>
        </section>
      </main>
    </AnimatedClosed>
  );
}
