"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "./utils";

gsap.registerPlugin(useGSAP);

/* ------------------------------------------------------------------ */
/*  AnimatedContainer – fade/slide in a single element                */
/* ------------------------------------------------------------------ */

export interface AnimatedContainerProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  scale?: number;
  once?: boolean;
  as?: React.ElementType;
}

export function AnimatedContainer({
  children,
  className,
  delay = 0,
  duration = 0.7,
  y = 24,
  x = 0,
  scale = 1,
  once = true,
  as: Tag = "div",
}: AnimatedContainerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.fromTo(
        ref.current,
        { opacity: 0, y, x, scale },
        {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration,
          delay,
          ease: "power3.out",
          clearProps: once ? "transform" : undefined,
        }
      );
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={cn("will-change-transform", className)} style={{ opacity: 0 }}>
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/*  AnimatedStagger – stagger children into view                      */
/* ------------------------------------------------------------------ */

export interface AnimatedStaggerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  duration?: number;
  y?: number;
  selector?: string;
}

export function AnimatedStagger({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  duration = 0.6,
  y = 20,
  selector = ":scope > *",
}: AnimatedStaggerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const items = ref.current.querySelectorAll(selector);
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger,
          delay,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  AnimatedText – character / word reveal                            */
/* ------------------------------------------------------------------ */

export interface AnimatedTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  by?: "char" | "word";
  as?: React.ElementType;
}

export function AnimatedText({
  text,
  className,
  delay = 0,
  duration = 0.5,
  stagger = 0.03,
  by = "char",
  as: Tag = "span",
}: AnimatedTextProps) {
  const ref = useRef<HTMLDivElement>(null);

  const parts = by === "char" ? text.split("") : text.split(" ");

  useGSAP(
    () => {
      if (!ref.current) return;
      const spans = ref.current.querySelectorAll(".anim-unit");
      gsap.fromTo(
        spans,
        { opacity: 0, y: 12, rotateX: -40 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration,
          stagger,
          delay,
          ease: "power2.out",
        }
      );
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={cn("inline-flex flex-wrap", className)} style={{ perspective: "500px" }}>
      {parts.map((part, i) => (
        <span
          key={i}
          className="anim-unit inline-block will-change-transform"
          style={{ opacity: 0 }}
        >
          {part === " " || by === "word" ? (
            <>
              {part}
              {by === "word" && i < parts.length - 1 ? "\u00A0" : ""}
            </>
          ) : (
            part
          )}
        </span>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/*  AnimatedCounter – number counting animation                       */
/* ------------------------------------------------------------------ */

export interface AnimatedCounterProps {
  value: number;
  className?: string;
  duration?: number;
  delay?: number;
}

export function AnimatedCounter({
  value,
  className,
  duration = 1.2,
  delay = 0,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const obj = { val: 0 };
      gsap.to(obj, {
        val: value,
        duration,
        delay,
        ease: "power2.out",
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = Math.round(obj.val).toString();
          }
        },
      });
    },
    { dependencies: [value] }
  );

  return (
    <span ref={ref} className={className}>
      0
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  AnimatedLine – horizontal line reveal                             */
/* ------------------------------------------------------------------ */

export interface AnimatedLineProps {
  className?: string;
  delay?: number;
  duration?: number;
  direction?: "left" | "right" | "center";
}

export function AnimatedLine({
  className,
  delay = 0,
  duration = 0.8,
  direction = "left",
}: AnimatedLineProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const origin =
        direction === "left"
          ? "left center"
          : direction === "right"
            ? "right center"
            : "center center";

      gsap.fromTo(
        ref.current,
        { scaleX: 0, transformOrigin: origin },
        { scaleX: 1, duration, delay, ease: "power3.inOut" }
      );
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      className={cn("h-px w-full bg-foreground/10", className)}
      style={{ transform: "scaleX(0)" }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  PageTransition – wraps full page content with smooth entrance     */
/* ------------------------------------------------------------------ */

export interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}
