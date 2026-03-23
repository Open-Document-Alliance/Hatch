"use client";

import { useState, useRef } from "react";
import { Button, toast } from "@hatch/ui";
import { Copy, Check } from "lucide-react";
import gsap from "gsap";

export function CopyJoinCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Join code copied to clipboard");

    // Flash animation on the code text
    if (codeRef.current) {
      gsap.fromTo(
        codeRef.current,
        { scale: 1.08, color: "rgb(16, 185, 129)" },
        { scale: 1, color: "", duration: 0.4, ease: "power2.out" }
      );
    }

    // Button pop
    if (buttonRef.current) {
      gsap.fromTo(
        buttonRef.current,
        { scale: 1.15 },
        { scale: 1, duration: 0.3, ease: "back.out(3)" }
      );
    }

    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 items-center justify-between rounded-lg border border-border bg-muted/50 px-4 py-3">
        <code ref={codeRef} className="font-mono text-2xl font-bold tracking-[0.3em] text-foreground will-change-transform">
          {code}
        </code>
        <Button
          ref={buttonRef}
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          className="shrink-0 transition-colors"
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
