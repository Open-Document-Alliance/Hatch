"use client";

import { useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  cn,
  Button,
  Separator,
  Avatar,
  AvatarFallback,
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
  ThemeToggle,
} from "@hatch/ui";
import { createClient } from "@/lib/supabase-browser";
import type { Profile } from "@hatch/types";
import {
  Users,
  ListChecks,
  Timer,
  Settings,
  LogOut,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeft,
  FileText,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const navItems = [
  { label: "Participants", href: "/participants", icon: Users },
  { label: "Teams", href: "/teams", icon: LayoutDashboard },
  { label: "Check-in", href: "/check-in", icon: ListChecks },
  { label: "Reg. Fields", href: "/registration-fields", icon: FileText },
  { label: "Timer", href: "/timer", icon: Timer },
  { label: "Settings", href: "/settings", icon: Settings },
];

function getInitials(name: string | undefined, email: string): string {
  if (name) {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
  return email[0]?.toUpperCase() ?? "?";
}

export function AdminSidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [collapsed, setCollapsed] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);

  // Entrance animation
  useGSAP(
    () => {
      if (!sidebarRef.current) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Sidebar slide in
      tl.fromTo(
        sidebarRef.current,
        { x: -20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, clearProps: "transform" },
        0
      );

      // Logo
      tl.fromTo(
        ".sidebar-logo",
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.4, clearProps: "transform" },
        0.15
      );

      // Nav items stagger
      tl.fromTo(
        ".sidebar-nav-item",
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 0.35, stagger: 0.05, clearProps: "transform" },
        0.25
      );

      // User section
      tl.fromTo(
        ".sidebar-user",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4, clearProps: "transform" },
        0.55
      );
    },
    { scope: sidebarRef }
  );

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        ref={sidebarRef}
        className={cn(
          "relative z-10 flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300",
          collapsed ? "w-16" : "w-64"
        )}
        style={{ opacity: 0 }}
      >
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
          <div className={cn("sidebar-logo flex items-center gap-3", collapsed && "mx-auto")}>
            <div className="text-xl font-semibold tracking-tight leading-none text-sidebar-accent-foreground">
              H
            </div>
            {!collapsed && (
              <div>
                <p className="text-xs text-sidebar-foreground/70">
                  Hatch
                </p>
                <h1 className="text-xl font-semibold tracking-tight leading-none text-sidebar-accent-foreground">
                  Admin
                </h1>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className={cn("h-8 w-8 shrink-0 transition-colors duration-200", collapsed && "hidden")}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeft className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-sidebar-border px-2 py-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 transition-colors duration-200"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </div>
        )}

        <nav className="flex-1 space-y-1 p-2">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            const button = (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={cn(
                  "sidebar-nav-item relative flex w-full items-center gap-3 rounded-lg border-0 px-3 py-2.5 text-sm transition-all duration-200",
                  collapsed && "justify-center px-0",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground before:absolute before:inset-y-1 before:left-0 before:w-[2px] before:rounded-full before:bg-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{button}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              );
            }

            return button;
          })}
        </nav>

        <Separator className="bg-sidebar-border" />
        <div className={cn("sidebar-user p-3", collapsed && "flex flex-col items-center")}>
          <div
            className={cn(
              "flex items-center gap-3",
              collapsed && "flex-col gap-2"
            )}
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="border border-sidebar-border bg-sidebar-accent text-xs font-medium text-sidebar-accent-foreground">
                {getInitials(profile.full_name, profile.email)}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-sidebar-accent-foreground">
                  {profile.full_name || "Admin"}
                </p>
                <p className="truncate text-xs text-sidebar-foreground/70">
                  {profile.email}
                </p>
              </div>
            )}
          </div>
          <div className={cn("mt-2 flex items-center", collapsed ? "flex-col gap-1" : "gap-1")}>
            <Tooltip>
              <TooltipTrigger asChild>
                <ThemeToggle className="h-8 w-8 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right">Toggle theme</TooltipContent>
              )}
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn("h-8 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground", collapsed ? "w-8 px-0" : "")}
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4" />
                  {!collapsed && <span className="ml-1.5">Sign out</span>}
                </Button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right">Sign out</TooltipContent>
              )}
            </Tooltip>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
