"use client";

import { AuthCard, ThemeToggle } from "@hatch/ui";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthCard
      headerLabel="Hatch / Admin Portal"
      bgText="ADMIN"
      headerTrailing={<ThemeToggle />}
    >
      {children}
    </AuthCard>
  );
}
