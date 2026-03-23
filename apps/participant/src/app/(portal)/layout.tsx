import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { PortalNav } from "@/components/portal-nav";
import type { Profile } from "@hatch/types";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const p = profile as Profile | null;
  if (!p) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <PortalNav profile={p} />
      <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </div>
  );
}
