# Hatch Design System Reference

Complete reference for the Hatch design system. All tokens and components are defined in `packages/ui/src/`.

---

## Architecture

```
packages/ui/src/
  globals.css          ← Design tokens, base styles, effect classes
  index.ts             ← Public exports
  utils.ts             ← cn() helper (clsx + tailwind-merge)

  # Core components
  button.tsx           ← Button with 7 variants, 5 sizes
  card.tsx             ← Card + Header/Title/Description/Content/Footer
  badge.tsx            ← Badge with 6 variants
  input.tsx            ← Text input
  textarea.tsx         ← Multiline input
  label.tsx            ← Form label
  select.tsx           ← Select dropdown (Radix)
  checkbox.tsx         ← Checkbox (Radix)
  switch.tsx           ← Toggle switch (Radix)

  # Overlay components
  dialog.tsx           ← Modal dialog (Radix)
  alert-dialog.tsx     ← Confirmation dialog (Radix)
  dropdown-menu.tsx    ← Context/dropdown menu (Radix)
  popover.tsx          ← Popover (Radix)
  tooltip.tsx          ← Tooltip (Radix)

  # Layout components
  separator.tsx        ← Horizontal/vertical divider
  skeleton.tsx         ← Loading placeholder
  tabs.tsx             ← Tabbed content (Radix)
  table.tsx            ← HTML table wrappers
  data-table.tsx       ← TanStack Table wrapper
  avatar.tsx           ← User avatar (Radix)

  # Shared layout components
  auth-card.tsx        ← Auth page wire-window card
  section-header.tsx   ← Label + title + description header
  error-banner.tsx     ← Error message banner
  status-dot.tsx       ← Animated status indicator

  # Animation components
  animated.tsx         ← GSAP-powered entrance animations
  countdown-display.tsx ← Countdown timer with phase animations

  # Theme
  theme-provider.tsx   ← React context for dark/light
  theme-toggle.tsx     ← Theme switch button
  theme-script.ts      ← Flash-prevention script
  sonner.tsx           ← Toast notifications
```

---

## Color System

Colors use OKLCH format: `oklch(lightness chroma hue)`.

- Lightness: 0 (black) to 1 (white)
- Chroma: 0 (gray) to ~0.4 (vivid)
- Hue: 0-360 degrees

The default theme is **monochrome** (chroma = 0 on all colors). Adding chroma to any token adds color.

### Semantic Color Map

```
┌─────────────────────────────────────────────────────┐
│  DARK THEME (default)                                │
│                                                      │
│  background ─── oklch(0.17)  ← page bg              │
│  foreground ─── oklch(0.93)  ← primary text          │
│  card ───────── oklch(0.19)  ← card surfaces         │
│  primary ────── oklch(0.93)  ← buttons, actions      │
│  primary-fg ─── oklch(0.17)  ← text on primary       │
│  secondary ──── oklch(0.23)  ← subtle surfaces       │
│  accent ─────── oklch(0.27)  ← hover surfaces        │
│  muted ──────── oklch(0.23)  ← subdued surfaces      │
│  muted-fg ───── oklch(0.72)  ← secondary text        │
│  border ─────── oklch(0.90/0.22) ← default borders   │
│  input ──────── oklch(0.90/0.22) ← form borders      │
│                                                      │
│  LIGHT THEME                                         │
│  Colors invert: primary becomes dark, bg light, etc. │
└─────────────────────────────────────────────────────┘
```

---

## Typography

| Role | Font | CSS Variable | Tailwind Class |
|------|------|-------------|----------------|
| Body | IBM Plex Mono | `--font-body` → `--font-sans` | `font-sans` (default) |
| Display | Bebas Neue | `--font-display` | `font-display` |
| Mono | JetBrains Mono | `--font-mono` | `font-mono` |

Headings (`h1`-`h6`) automatically use the display font with tight letter-spacing and line-height.

### Text Styling Patterns

```
Labels:     text-[10px] font-medium uppercase tracking-[0.24em] text-muted-foreground
Body:       text-sm text-foreground
Muted:      text-[11px] uppercase tracking-[0.14em] text-muted-foreground
Display:    font-display text-4xl text-foreground
Tiny:       text-[9px] uppercase tracking-[0.16em] text-muted-foreground
```

---

## Component Variants

### Button

| Variant | Classes | Use Case |
|---------|---------|----------|
| `default` | `bg-primary text-primary-foreground` | Primary actions |
| `outline` | `border-input bg-card text-foreground` | Secondary actions |
| `secondary` | `bg-secondary text-secondary-foreground` | Tertiary actions |
| `ghost` | `bg-transparent text-muted-foreground` | Subtle actions, nav items |
| `link` | `text-foreground underline` | Inline links |
| `destructive` | `bg-primary text-primary-foreground` | Delete/danger (change destructive token for red) |
| `success` | `bg-primary text-primary-foreground` | Positive actions (change success token for green) |

Sizes: `sm` (h-9), `default` (h-11), `lg` (h-12), `xl` (h-14), `icon` (h-11 w-11)

### Badge

| Variant | Classes |
|---------|---------|
| `default` | `bg-primary text-primary-foreground` |
| `secondary` | `bg-foreground/6 text-foreground/72` |
| `outline` | `border-border bg-card text-muted-foreground` |
| `success` | `bg-primary text-primary-foreground` |
| `warning` | `bg-foreground/8 text-foreground/72` |
| `destructive` | `bg-primary text-primary-foreground` |

### Card

Uses `bg-card border-border shadow-[var(--shadow-card)]`. Shadow adapts to dark/light via CSS custom properties.

---

## Effect Classes

These CSS classes provide the signature brutalist look:

| Class | Effect | Toggle |
|-------|--------|--------|
| `.surface-panel` | Gradient card with hard shadow | Change `--shadow-panel` |
| `.wire-window` | Framed box with header bar | Change `--wire-*` tokens |
| `.scanlines` | CRT-style horizontal lines (::after) | `--scanline-opacity: 0` to disable |
| `.noise-overlay` | Dot-pattern texture (::before) | `--noise-opacity: 0` to disable |
| `.outline-wordmark` | Text-stroke display text | Change `--wordmark-stroke` |

---

## Animation Components

All animations use GSAP. Import from `@hatch/ui`:

| Component | Props | Purpose |
|-----------|-------|---------|
| `AnimatedContainer` | `delay`, `duration`, `y`, `x`, `scale` | Fade/slide single element |
| `AnimatedStagger` | `stagger`, `delay`, `y`, `selector` | Stagger children entrance |
| `AnimatedText` | `text`, `by` ("char"/"word"), `stagger` | Character/word reveal |
| `AnimatedCounter` | `value`, `duration` | Number counting |
| `AnimatedLine` | `direction`, `delay` | Horizontal line reveal |
| `PageTransition` | none | Full page fade entrance |

---

## Shared Layout Components

### AuthCard

Full-page auth layout with wire-window card and GSAP animations.

```tsx
import { AuthCard } from "@hatch/ui";

<AuthCard
  headerLabel="Hatch / Portal"
  bgText="HATCH"
  titleLabel="Access"
  title="Hatch"
  statusLabel="Portal / Live"
  footerText="Powered by Hatch"
>
  {/* Auth form content */}
</AuthCard>
```

### SectionHeader

Consistent page section header pattern.

```tsx
import { SectionHeader, StatusDot } from "@hatch/ui";

<SectionHeader
  label="Session / Login"
  title="Enter"
  description="Sign in to continue."
  trailing={<StatusDot label="Live" color="#10b981" />}
/>
```

### ErrorBanner

Error message display with optional icon.

```tsx
import { ErrorBanner } from "@hatch/ui";
import { AlertCircle } from "lucide-react";

<ErrorBanner icon={<AlertCircle className="h-4 w-4" />}>
  Something went wrong
</ErrorBanner>
```

---

## Tailwind CSS v4

Hatch uses Tailwind CSS v4 with `@theme inline` for token registration. PostCSS config is in each app's `postcss.config.mjs`.

The `@source` directive in each app's `globals.css` tells Tailwind to scan the UI package:

```css
@import "tailwindcss";
@source "../../../../packages/ui/src";
@import "@hatch/ui/globals.css";
```

Custom utility classes are automatically generated from `@theme inline` tokens.
