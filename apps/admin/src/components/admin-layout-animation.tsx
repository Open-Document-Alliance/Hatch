"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { PortalStatusIndicator } from "@/components/portal-status-indicator";

gsap.registerPlugin(useGSAP);

export function AdminLayoutAnimation({ children }: { children: React.ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!mainRef.current) return;
      gsap.fromTo(
        mainRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out" },
      );
    },
    { scope: mainRef }
  );

  return (
    <main ref={mainRef} className="relative flex-1 overflow-hidden" style={{ opacity: 0 }}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-end px-5 py-3 lg:px-6">
          <PortalStatusIndicator />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 lg:px-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </div>
      </div>
    </main>
  );
}
