"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export interface AuthCardProps {
  children: React.ReactNode;
  /** Text shown in the header bar, e.g. "Hatch / Participant Portal" */
  headerLabel?: string;
  /** Large background text, e.g. "HATCH" */
  bgText?: string;
  /** Footer text, e.g. "Powered by Hatch" */
  footerText?: string;
  /** Slot for trailing content in the header bar (e.g. ThemeToggle) */
  headerTrailing?: React.ReactNode;
}

export function AuthCard({
  children,
  headerLabel = "Hatch / Portal",
  bgText = "HATCH",
  footerText = "Powered by Hatch",
  headerTrailing,
}: AuthCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        ".auth-bg-text",
        { opacity: 0, scale: 0.92, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 1.4 },
        0
      );

      tl.fromTo(
        ".auth-card",
        { opacity: 0, y: 40, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8 },
        0.15
      );

      tl.fromTo(
        ".auth-card-header",
        { opacity: 0 },
        { opacity: 1, duration: 0.5 },
        0.4
      );

      tl.fromTo(
        ".auth-card-content",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6 },
        0.5
      );

      tl.fromTo(
        ".auth-card-footer",
        { opacity: 0 },
        { opacity: 1, duration: 0.4 },
        0.8
      );
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative flex min-h-[100dvh] items-center justify-center p-4">
      {/* Background text */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="auth-bg-text hidden md:block"
          style={{ opacity: 0 }}
        >
          <div className="outline-wordmark text-[16rem] font-semibold tracking-tight leading-[0.82] opacity-10 xl:text-[20rem]">
            {bgText}
          </div>
        </div>
      </div>

      {/* Card */}
      <div
        className="auth-card relative w-full max-w-[30rem] overflow-hidden rounded-2xl border border-border bg-card px-5 pb-5 pt-4 sm:max-w-[32rem] sm:px-7 sm:pb-6 sm:pt-5"
        style={{ opacity: 0 }}
      >
        {/* Header bar */}
        <div
          className="auth-card-header mb-5 flex items-center justify-between sm:mb-6"
          style={{ opacity: 0 }}
        >
          <p className="text-xs text-muted-foreground">
            {headerLabel}
          </p>
          {headerTrailing}
        </div>

        {/* Content */}
        <div
          className="auth-card-content"
          style={{ opacity: 0 }}
        >
          {children}
        </div>

        {/* Footer */}
        <p
          className="auth-card-footer mt-6 border-t border-border pt-4 text-xs text-muted-foreground"
          style={{ opacity: 0 }}
        >
          {footerText}
        </p>
      </div>
    </div>
  );
}
