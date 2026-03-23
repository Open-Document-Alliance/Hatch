# CLAUDE.md

## Project Overview

Hatch is an open-source hackathon management system built as a Turborepo monorepo with two Next.js 15 apps (participant portal on port 3000, admin dashboard on port 3001) sharing a Supabase backend and a shared UI component library. It is designed to be forked and customized for any hackathon.

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript 5.7
- **Styling**: Tailwind CSS v4, Radix UI, class-variance-authority
- **Animations**: GSAP 3.12 + @gsap/react
- **State**: TanStack React Query, React Form, React Table
- **Database**: Supabase (PostgreSQL + Auth + Realtime)
- **Monorepo**: Turborepo + pnpm workspaces
- **Fonts**: Bebas Neue (display), IBM Plex Mono (body)

## Workspace Structure

```
apps/participant/  → Participant portal (port 3000)
apps/admin/        → Admin dashboard (port 3001)
packages/ui/       → Shared UI component library (@hatch/ui)
packages/types/    → Shared TypeScript types & Zod schemas (@hatch/types)
packages/supabase/ → Database client & types (@hatch/supabase)
supabase/          → Migrations & local Supabase config
docs/              → Customization guides and design system reference
```

## Common Commands

- `pnpm dev` — Start both apps in dev mode
- `pnpm turbo type-check` — Run TypeScript checking across all packages
- `npx supabase db reset` — Reset local database and re-apply all migrations
- `npx supabase start` — Start local Supabase instance

## Design System

The design system is centralized in `packages/ui/src/globals.css` with three key sections:

1. **§ PERSONALITY** — Shape tokens (`--radius-base`, `--shadow-offset`, `--grid-size`) that control the overall design character
2. **§ COLOR PALETTE** — Semantic color tokens using OKLCH in `@theme inline` and `:root` blocks
3. **§ EFFECT CLASSES** — `.surface-panel`, `.wire-window`, `.scanlines`, `.noise-overlay`

### Token-Based Components

All UI components use **semantic token classes** (e.g., `bg-primary text-primary-foreground`) instead of hardcoded `dark:/light:` color classes. This means:
- Changing color tokens in `globals.css` automatically updates all components
- Components work in both dark and light themes without `dark:` prefixes
- New themes only require editing the token values

### Shared Layout Components

Both apps share layout components from `@hatch/ui`:
- `AuthCard` — Wire-window auth page layout (used by both login flows)
- `SectionHeader` — Label + title + description pattern
- `ErrorBanner` — Error message display
- `StatusDot` — Animated status indicator

## Documentation

- `docs/ABOUT.md` — What Hatch is, vision, architecture
- `docs/CUSTOMIZATION.md` — How to rebrand and customize
- `docs/DESIGN_SYSTEM.md` — Complete token and component reference

## Rules

- **NEVER leave dev servers running in the background after completing a task.** Do not start long-running dev server processes. If you need to verify something compiles, use `tsc --noEmit` instead. If the user asks you to start dev servers, warn them that the process will need to be managed in their own terminal.
- The `@hatch/supabase` package has pre-existing type errors (missing `@types/node`) — these are not caused by your changes.
- GSAP animations are used throughout both apps. The reusable animation components live in `packages/ui/src/animated.tsx`.
- The default design uses a monochrome/grayscale theme with square edges (no border-radius), OKLCH colors, and a hard-edged brutalist aesthetic. But the design system supports any aesthetic via the personality and color tokens.
- **Use semantic token classes** in components (`bg-primary`, `text-foreground`, `border-border`), NOT hardcoded colors with `dark:` prefixes (`bg-black dark:bg-white`).
- When adding new UI components, create them in `packages/ui/src/` and export from `index.ts` so both apps can share them.
