"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function AnimatedDashboard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Welcome section
      tl.fromTo(
        ".dash-welcome",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, clearProps: "transform" },
        0
      );

      // Stats cards stagger
      tl.fromTo(
        ".dash-stat",
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.1, clearProps: "transform" },
        0.15
      );

      // Team card
      tl.fromTo(
        ".dash-team",
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.6, clearProps: "transform" },
        0.35
      );
    },
    { scope: ref }
  );

  return <div ref={ref}>{children}</div>;
}
