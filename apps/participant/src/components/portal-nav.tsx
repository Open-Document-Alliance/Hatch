"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Button, Avatar, AvatarFallback, Separator, ThemeToggle, cn } from "@hatch/ui";
import { createClient } from "@/lib/supabase-browser";
import type { Profile } from "@hatch/types";
import { LogOut, LayoutDashboard, Users, Menu, X } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/team", label: "Team", icon: Users },
];

export function PortalNav({ profile }: { profile: Profile }) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Header entrance animation
  useGSAP(
    () => {
      if (!headerRef.current) return;
      gsap.fromTo(
        headerRef.current,
        { y: -8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "transform" }
      );
    },
    { scope: headerRef }
  );

  // Mobile menu animation
  const animateMobileMenu = useCallback((open: boolean) => {
    if (!mobileMenuRef.current) return;
    if (open) {
      gsap.fromTo(
        mobileMenuRef.current,
        { height: 0, opacity: 0 },
        { height: "auto", opacity: 1, duration: 0.35, ease: "power2.out" }
      );
      const items = mobileMenuRef.current.querySelectorAll(".mobile-nav-item");
      gsap.fromTo(
        items,
        { opacity: 0, x: -12 },
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.05, delay: 0.1, ease: "power2.out" }
      );
    } else {
      gsap.to(mobileMenuRef.current, {
        height: 0,
        opacity: 0,
        duration: 0.25,
        ease: "power2.in",
      });
    }
  }, []);

  function toggleMobile() {
    const next = !mobileOpen;
    setMobileOpen(next);
    // Small delay to ensure DOM is rendered
    requestAnimationFrame(() => animateMobileMenu(next));
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      style={{ opacity: 0 }}
    >
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-end gap-3 transition-opacity hover:opacity-70"
          >
            <div className="text-2xl font-semibold tracking-tight leading-none text-foreground">
              H
            </div>
            <div className="flex flex-col items-start leading-none">
              <span className="text-xs text-muted-foreground">
                Hatch
              </span>
              <span className="text-[1.45rem] font-semibold tracking-tight leading-none text-foreground">
                Portal
              </span>
            </div>
          </button>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Button
                  key={link.href}
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push(link.href)}
                  className={cn(
                    "gap-2 transition-all duration-200",
                    isActive &&
                      "bg-accent text-accent-foreground"
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Button>
              );
            })}
          </nav>
        </div>

        {/* Desktop user section */}
        <div className="hidden items-center gap-3 md:flex">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-accent text-xs font-medium text-muted-foreground">
                {getInitials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">
              {profile.full_name || profile.email}
            </span>
          </div>
          <ThemeToggle />
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Sign out</span>
          </Button>
        </div>

        {/* Mobile hamburger */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={toggleMobile}
        >
          <div className="relative h-5 w-5">
            <Menu className={cn("absolute inset-0 h-5 w-5 transition-all duration-300", mobileOpen ? "rotate-90 opacity-0" : "rotate-0 opacity-100")} />
            <X className={cn("absolute inset-0 h-5 w-5 transition-all duration-300", mobileOpen ? "rotate-0 opacity-100" : "-rotate-90 opacity-0")} />
          </div>
        </Button>
      </div>

      {/* Mobile menu */}
      <div
        ref={mobileMenuRef}
        className="overflow-hidden border-t border-border/40 md:hidden"
        style={{ height: mobileOpen ? "auto" : 0, opacity: mobileOpen ? 1 : 0 }}
      >
        <div className="px-4 py-3">
          <div className="mobile-nav-item flex items-center gap-2 pb-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-accent text-xs font-medium text-muted-foreground">
                {getInitials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {profile.full_name || "Participant"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profile.email}
              </p>
            </div>
          </div>
          <Separator className="mb-3" />
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Button
                  key={link.href}
                  variant="ghost"
                  className={cn(
                    "mobile-nav-item w-full justify-start gap-2",
                    isActive && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => {
                    router.push(link.href);
                    setMobileOpen(false);
                  }}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Button>
              );
            })}
            <Separator className="my-1" />
            <Button
              variant="ghost"
              className="mobile-nav-item w-full justify-start gap-2 text-destructive hover:text-destructive"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
