# Customizing Hatch

Hatch is designed to be forked and customized for your hackathon. This guide covers everything you need to change to make it yours.

## Quick Start (5 minute rebrand)

1. **Colors** — Edit `packages/ui/src/globals.css`, change the `§ COLOR PALETTE` section
2. **Fonts** — Edit `apps/*/src/app/layout.tsx`, swap the Google Font imports
3. **Shape** — Edit `--radius-base` in `globals.css` (0 = sharp, 0.5rem = rounded)
4. **Name** — Search and replace "Hatch" across the codebase

---

## Design Tokens

All visual tokens live in one file: **`packages/ui/src/globals.css`**

### § PERSONALITY (line ~30)

These tokens control the overall design character:

| Token | Default | Effect |
|-------|---------|--------|
| `--radius-base` | `0` | Border radius for all components. `0` = brutalist, `0.5rem` = rounded, `9999px` = pill |
| `--shadow-offset` | `10px` | Hard shadow distance. `0` = flat design |
| `--shadow-blur` | `0px` | Shadow blur. `0` = hard edges, `8px` = soft |
| `--grid-size` | `40px` | Background grid spacing. `0px` = no grid |

### § COLOR PALETTE (line ~50)

The color system uses [OKLCH](https://oklch.com) for perceptual uniformity. Colors are defined for dark theme (default) and light theme.

**Semantic color roles:**

| Token | Purpose |
|-------|---------|
| `--color-primary` | Main action color (buttons, links, focus rings) |
| `--color-primary-foreground` | Text on primary backgrounds |
| `--color-secondary` | Subtle actions, secondary buttons |
| `--color-accent` | Hover states, highlighted surfaces |
| `--color-muted` | Subdued surfaces |
| `--color-muted-foreground` | Secondary text, labels, descriptions |
| `--color-destructive` | Delete/danger actions |
| `--color-success` | Positive feedback |
| `--color-warning` | Caution states |
| `--color-card` | Card/panel backgrounds |
| `--color-background` | Page background |
| `--color-foreground` | Primary text |
| `--color-border` | Default borders |
| `--color-input` | Form input borders |

**Adding a brand color:**

```css
/* In the @theme inline block and the :root dark block: */
--color-primary: oklch(0.65 0.24 265);          /* blue */
--color-primary-foreground: oklch(0.98 0 0);     /* white text */

/* In the :root[data-theme="light"] block: */
--color-primary: oklch(0.50 0.24 265);           /* darker blue */
--color-primary-foreground: oklch(0.98 0 0);
```

**Adding colored feedback states:**

```css
--color-destructive: oklch(0.65 0.29 29);        /* red */
--color-destructive-foreground: oklch(0.98 0 0);
--color-success: oklch(0.72 0.19 155);            /* green */
--color-success-foreground: oklch(0.98 0 0);
--color-warning: oklch(0.80 0.18 85);             /* amber */
--color-warning-foreground: oklch(0.15 0 0);
```

**Important:** When you change a token in `@theme inline`, also change it in the `:root, :root[data-theme="dark"]` block (these must stay in sync).

### Effect Tokens

Effect classes (`.surface-panel`, `.wire-window`, `.scanlines`, `.noise-overlay`) automatically adapt to the theme. Their colors are defined as CSS custom properties in the `:root` blocks:

- `--shadow-card` / `--shadow-panel` — Card and panel shadows
- `--surface-from` / `--surface-to` — Panel gradient colors
- `--wire-bg`, `--wire-border` — Wire window styling
- `--scanline-opacity`, `--noise-opacity` — Effect intensities

---

## Fonts

Fonts are loaded in each app's `layout.tsx` via `next/font/google`:

```tsx
// apps/participant/src/app/layout.tsx
const bodyFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",    // ← must be --font-body
});

const displayFont = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",  // ← must be --font-display
});
```

To change fonts, swap the import and keep the CSS variable names. Both apps should use the same fonts.

---

## Components

All shared UI components live in `packages/ui/src/`. Components use semantic token classes (e.g., `bg-primary text-primary-foreground`) instead of hardcoded colors, so they automatically adapt when you change the design tokens.

### Key components to customize:

| Component | File | What to change |
|-----------|------|----------------|
| Button | `button.tsx` | Variant styles, sizes |
| Card | `card.tsx` | Border, shadow, padding |
| Badge | `badge.tsx` | Variant colors |
| Input | `input.tsx` | Border, focus style |
| AuthCard | `auth-card.tsx` | Auth page layout, wire-window frame |
| SectionHeader | `section-header.tsx` | Page section headers |
| CountdownDisplay | `countdown-display.tsx` | Timer animations |

### Adding a new component:

1. Create `packages/ui/src/my-component.tsx`
2. Use semantic token classes (`bg-card`, `text-foreground`, `border-border`, etc.)
3. Export from `packages/ui/src/index.ts`
4. Import in apps: `import { MyComponent } from "@hatch/ui"`

---

## Adding Pages and Sections

### Participant app pages

Pages live in `apps/participant/src/app/`. The App Router directory structure maps to URL routes:

```
(auth)/login/page.tsx     → /login
(auth)/register/page.tsx  → /register
(portal)/dashboard/page.tsx → /dashboard
(portal)/team/page.tsx    → /team
```

To add a new portal page:
1. Create `apps/participant/src/app/(portal)/my-page/page.tsx`
2. It automatically gets the portal navigation layout
3. Use shared components from `@hatch/ui`

### Admin app pages

```
(dashboard)/participants/page.tsx → /participants
(dashboard)/teams/page.tsx        → /teams
(dashboard)/settings/page.tsx     → /settings
```

To add a new admin page:
1. Create `apps/admin/src/app/(dashboard)/my-page/page.tsx`
2. Add it to the nav items in `apps/admin/src/components/admin-sidebar.tsx`

---

## Shared UI Library

Both the participant and admin apps share `@hatch/ui`. This ensures:
- Consistent look and feel across both apps
- Single place to update components
- Design token changes propagate everywhere

**Shared layout components:**
- `AuthCard` — Wire-window auth page (used by both login flows)
- `SectionHeader` — Label + title + description pattern
- `ErrorBanner` — Error message display
- `StatusDot` — Animated status indicator

---

## Dark/Light Theme

Theme switching is handled by `ThemeProvider` and `themeInitScript` from `@hatch/ui`. The default is dark. Users toggle via `ThemeToggle`.

Components use semantic token classes that automatically resolve to the correct color for the active theme. You do NOT need `dark:` prefixed classes.

**Example:**
```tsx
// ✅ Correct — uses semantic tokens, works in both themes
<div className="bg-card text-foreground border-border">

// ❌ Avoid — hardcoded colors need dark: overrides
<div className="bg-white text-black border-gray-200 dark:bg-black dark:text-white dark:border-gray-800">
```

---

## Hackathon Name

The hackathon name is stored in the `hackathon_settings` database table and can be changed from the admin Settings page. It appears dynamically in the participant portal.

To change static references to "Hatch" (in page titles, footers, etc.), search and replace across the codebase.
