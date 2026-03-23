"use client";

import { AuthCard, ThemeToggle } from "@hatch/ui";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthCard
      headerLabel="Hatch / Participant Portal"
      bgText="HATCH"
      headerTrailing={<ThemeToggle />}
    >
      {children}
    </AuthCard>
  );
}
