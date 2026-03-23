"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function AnimatedClosed({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Background text
      const bgText = ref.current.querySelector(".closed-bg-text");
      if (bgText) {
        tl.fromTo(
          bgText,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 1.4, clearProps: "transform" },
          0
        );
      }

      // Lines
      tl.fromTo(
        ".closed-line",
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, ease: "power3.inOut", stagger: 0.1, clearProps: "transform" },
        0
      );

      // Main card
      tl.fromTo(
        ".closed-card",
        { opacity: 0, y: 40, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, clearProps: "transform" },
        0.15
      );

      // Content sections stagger
      const sections = ref.current.querySelectorAll(".closed-section");
      if (sections.length > 0) {
        tl.fromTo(
          sections,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, clearProps: "transform" },
          0.5
        );
      }
    },
    { scope: ref }
  );

  return <div ref={ref}>{children}</div>;
}
