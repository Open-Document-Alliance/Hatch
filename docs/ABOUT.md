# What is Hatch?

Hatch is an open-source hackathon management system. It handles participant registration, team formation, check-in, countdown timers, and event configuration — everything an organizer needs to run a hackathon.

## Vision

Hatch is designed to be **forked and customized**. Every hackathon has its own brand, and Hatch makes it trivially easy to:

- Rebrand with your own colors, fonts, and design language
- Add custom registration fields for your event
- Configure team sizes, signup limits, and time windows
- Display countdown timers on screens at your venue

The goal is a production-ready system that organizers can deploy in an afternoon, not a framework that requires weeks of development.

## Architecture

Hatch is a monorepo with two Next.js 15 apps sharing a common backend and UI library:

```
┌─────────────────────────────────────────────────┐
│                  @hatch/ui                       │
│         Shared component library                 │
│    (design tokens, components, animations)       │
├────────────────────┬────────────────────────────┤
│  Participant App   │      Admin Dashboard        │
│  (port 3000)       │      (port 3001)            │
│  - Registration    │  - Participant management   │
│  - Team formation  │  - Team management          │
│  - Dashboard       │  - Check-in                 │
│                    │  - Timer control             │
│                    │  - Settings                  │
│                    │  - Custom fields             │
├────────────────────┴────────────────────────────┤
│              Supabase (PostgreSQL)                │
│   Auth · Realtime · Row Level Security           │
└─────────────────────────────────────────────────┘
```

### Participant Portal (port 3000)
Where participants register, form teams, and check their status. Features:
- Email + OAuth (Google/GitHub) authentication
- Team creation with shareable 6-character join codes
- Dashboard with check-in status and team info
- Portal gating (organizers control when registration is open)

### Admin Dashboard (port 3001)
Where organizers manage the event. Features:
- Participant list with search, filtering, and custom field data
- Team management with completion tracking
- One-click check-in system
- Countdown timer with realtime sync (display on venue screens)
- Custom registration fields (text, multiselect)
- Event settings (name, signup limits, team sizes, time windows)

### Shared UI (@hatch/ui)
Both apps share a component library that ensures visual consistency:
- Design tokens in `globals.css` — change once, update everywhere
- Semantic color system — components use tokens, not hardcoded colors
- GSAP animations — reusable entrance and transition animations
- Shared layout components — AuthCard, SectionHeader, ErrorBanner

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, Radix UI, class-variance-authority |
| Animations | GSAP 3.12 + @gsap/react |
| State | TanStack React Query, React Form, React Table |
| Database | Supabase (PostgreSQL + Auth + Realtime) |
| Monorepo | Turborepo + pnpm workspaces |
| Fonts | Bebas Neue (display), IBM Plex Mono (body) |

## Design Philosophy

The default Hatch theme is a **monochrome brutalist** aesthetic:
- Square edges (no border-radius)
- Hard-offset shadows
- Monospace body text
- Display font for headings
- Grid background with CRT scanlines and noise overlays
- High contrast black/white color palette

But the design system is built to support any aesthetic. Change `--radius-base` to `0.5rem` and the brutalist edges become rounded. Add chroma to `--color-primary` and the monochrome palette gains color. Swap the fonts and the entire personality shifts.
