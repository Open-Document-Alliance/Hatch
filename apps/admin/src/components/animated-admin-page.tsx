"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function AnimatedAdminPage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;

      // Page content fade in
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", clearProps: "transform" }
      );

      // Stagger stats cards
      const stats = ref.current.querySelectorAll(".stat-card");
      if (stats.length > 0) {
        gsap.fromTo(
          stats,
          { opacity: 0, y: 20, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.08,
            delay: 0.1,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }

      // Stagger content cards
      const cards = ref.current.querySelectorAll(".content-card");
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.1,
            delay: 0.2,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }
    },
    { scope: ref }
  );

  return (
    <div ref={ref} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}
