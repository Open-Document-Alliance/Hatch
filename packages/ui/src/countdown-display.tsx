"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "./utils";

gsap.registerPlugin(useGSAP);

export interface CountdownDisplayProps {
  deadline: string;
  startedAt: string | null;
  title?: string;
  className?: string;
}

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

function calcTimeLeft(deadline: string): TimeLeft {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
  return {
    hours: Math.floor(diff / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
    totalMs: diff,
  };
}

type Phase = "normal" | "last_hour" | "last_10_min" | "last_minute" | "last_10_sec" | "finished";

function getPhase(ms: number): Phase {
  if (ms <= 0) return "finished";
  if (ms <= 10_000) return "last_10_sec";
  if (ms <= 60_000) return "last_minute";
  if (ms <= 600_000) return "last_10_min";
  if (ms <= 3_600_000) return "last_hour";
  return "normal";
}

export function CountdownDisplay({
  deadline,
  startedAt,
  title,
  className,
}: CountdownDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const digitsRef = useRef<HTMLDivElement>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calcTimeLeft(deadline));
  const [phase, setPhase] = useState<Phase>(() => getPhase(calcTimeLeft(deadline).totalMs));
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Update every 100ms for smooth countdown
  useEffect(() => {
    if (!startedAt) return;

    const interval = setInterval(() => {
      const tl = calcTimeLeft(deadline);
      setTimeLeft(tl);
      setPhase(getPhase(tl.totalMs));
    }, 100);

    return () => clearInterval(interval);
  }, [deadline, startedAt]);

  // GSAP animations based on phase
  const animatePhase = useCallback((currentPhase: Phase) => {
    // Kill previous animations
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    // Reset styles
    if (containerRef.current) {
      gsap.set(containerRef.current, { clearProps: "all" });
    }
    if (glowRef.current) {
      gsap.set(glowRef.current, { clearProps: "all" });
    }
    if (digitsRef.current) {
      gsap.set(digitsRef.current, { clearProps: "all" });
    }

    const tl = gsap.timeline({ repeat: -1 });
    timelineRef.current = tl;

    switch (currentPhase) {
      case "last_hour":
        // Subtle glow pulsing
        if (glowRef.current) {
          tl.to(glowRef.current, {
            opacity: 0.6,
            scale: 1.05,
            duration: 2,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
        break;

      case "last_10_min":
        // Digits warm orange, gentle pulse
        if (digitsRef.current) {
          tl.to(digitsRef.current, {
            color: "#f97316",
            duration: 1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
        if (glowRef.current) {
          tl.to(
            glowRef.current,
            {
              opacity: 0.8,
              scale: 1.1,
              duration: 1.5,
              yoyo: true,
              ease: "sine.inOut",
            },
            0
          );
        }
        break;

      case "last_minute":
        // Rapid border pulse, red shift
        if (containerRef.current) {
          tl.to(containerRef.current, {
            borderColor: "#ef4444",
            boxShadow: "0 0 40px rgba(239,68,68,0.4)",
            duration: 0.5,
            yoyo: true,
            ease: "power2.inOut",
          });
        }
        if (digitsRef.current) {
          tl.to(
            digitsRef.current,
            {
              color: "#ef4444",
              scale: 1.02,
              duration: 0.5,
              yoyo: true,
              ease: "power2.inOut",
            },
            0
          );
        }
        break;

      case "last_10_sec":
        // Dramatic scale bounce, screen flash
        if (containerRef.current) {
          tl.to(containerRef.current, {
            scale: 1.05,
            backgroundColor: "rgba(239,68,68,0.1)",
            borderColor: "#dc2626",
            boxShadow: "0 0 80px rgba(220,38,38,0.6)",
            duration: 0.3,
            yoyo: true,
            ease: "power3.inOut",
          });
        }
        if (digitsRef.current) {
          tl.to(
            digitsRef.current,
            {
              color: "#dc2626",
              scale: 1.08,
              duration: 0.3,
              yoyo: true,
              ease: "power3.inOut",
            },
            0
          );
        }
        break;

      case "finished":
        // Final flash then hold
        if (timelineRef.current) {
          timelineRef.current.kill();
        }
        if (containerRef.current) {
          gsap.to(containerRef.current, {
            backgroundColor: "rgba(239,68,68,0.15)",
            borderColor: "#dc2626",
            boxShadow: "0 0 100px rgba(220,38,38,0.5)",
            duration: 0.5,
          });
        }
        if (digitsRef.current) {
          gsap.to(digitsRef.current, {
            color: "#dc2626",
            scale: 1.1,
            duration: 0.5,
          });
        }
        break;

      default:
        // Normal — no animation
        break;
    }
  }, []);

  // Trigger animation on phase change
  useEffect(() => {
    animatePhase(phase);
    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [phase, animatePhase]);

  const pad = (n: number) => n.toString().padStart(2, "0");
  const notStarted = !startedAt;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex flex-col items-center justify-center border-2 border-border bg-card p-12 text-foreground transition-colors",
        className
      )}
    >
      {/* Glow effect layer */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(12,147,231,0.3) 0%, transparent 70%)",
        }}
      />

      {/* Title */}
      {title && (
        <h2 className="mb-6 text-xl font-medium uppercase tracking-widest text-muted-foreground">
          {title}
        </h2>
      )}

      {/* Timer digits */}
      {notStarted ? (
        <div className="text-2xl font-medium text-muted-foreground">
          Waiting to start...
        </div>
      ) : phase === "finished" ? (
        <div ref={digitsRef} className="text-center">
          <div className="text-8xl font-bold tabular-nums tracking-tight text-foreground md:text-[12rem]">
            TIME&apos;S UP
          </div>
        </div>
      ) : (
        <div
          ref={digitsRef}
          className="flex items-baseline gap-2 text-foreground md:gap-4"
        >
          <div className="text-center">
            <span className="text-7xl font-bold tabular-nums tracking-tight md:text-[10rem]">
              {pad(timeLeft.hours)}
            </span>
            <p className="mt-2 text-sm uppercase tracking-widest text-muted-foreground">
              Hours
            </p>
          </div>
          <span className="text-6xl font-bold text-muted-foreground md:text-8xl">
            :
          </span>
          <div className="text-center">
            <span className="text-7xl font-bold tabular-nums tracking-tight md:text-[10rem]">
              {pad(timeLeft.minutes)}
            </span>
            <p className="mt-2 text-sm uppercase tracking-widest text-muted-foreground">
              Minutes
            </p>
          </div>
          <span className="text-6xl font-bold text-muted-foreground md:text-8xl">
            :
          </span>
          <div className="text-center">
            <span className="text-7xl font-bold tabular-nums tracking-tight md:text-[10rem]">
              {pad(timeLeft.seconds)}
            </span>
            <p className="mt-2 text-sm uppercase tracking-widest text-muted-foreground">
              Seconds
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
