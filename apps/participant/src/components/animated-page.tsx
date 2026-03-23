"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function AnimatedPage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;

      // Page entrance
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", clearProps: "transform" }
      );

      // Stagger cards within the page
      const cards = ref.current.querySelectorAll(".anim-card");
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            stagger: 0.1,
            delay: 0.15,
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
