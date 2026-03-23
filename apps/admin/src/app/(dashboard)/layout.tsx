import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminLayoutAnimation } from "@/components/admin-layout-animation";
import type { Profile } from "@hatch/types";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
  if (!p || p.role !== "admin") redirect("/login");

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      <AdminSidebar profile={p} />
      <AdminLayoutAnimation>
        {children}
      </AdminLayoutAnimation>
    </div>
  );
}
