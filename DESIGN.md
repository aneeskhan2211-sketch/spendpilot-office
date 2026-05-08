# SpendPilot Office — Design Brief

## Purpose
Premium B2B SaaS for enterprise office expense management. Enables multi-role approval workflows, financial tracking, and compliance-grade reporting.

## Tone & Aesthetic
Refined, trustworthy minimalism. Enterprise-grade visual system inspired by Stripe, Linear, Notion. Dark-first with precise color semantics for financial data. Professional depth through elevated surfaces and purposeful shadow hierarchy.

## Differentiation
Financial precision meets elegant restraint. Role-based access clearly signaled through visual hierarchy. Semantic color coding (indigo = trust, blue = action, green = success, amber = warning, red = destructive) guides every interaction.

## Color Palette (OKLCH)

| Role | Light L | C | H | Dark L | C | H | Purpose |
|------|---------|---|---|--------|---|---|----------|
| Background | 0.99 | 0 | — | 0.08 | 0 | — | Core surface |
| Foreground | 0.15 | 0.01 | 270 | 0.96 | 0.01 | 270 | Text |
| Card | 1.0 | 0 | — | 0.14 | 0.01 | 250 | Elevated UI |
| Primary | 0.42 | 0.12 | 280 | 0.58 | 0.18 | 252 | Deep indigo |
| Accent | 0.58 | 0.18 | 252 | 0.65 | 0.22 | 252 | Electric blue |
| Chart-1 | 0.58 | 0.18 | 252 | 0.65 | 0.22 | 252 | Primary series |
| Chart-2 | 0.61 | 0.16 | 150 | 0.68 | 0.18 | 150 | Success (emerald) |
| Chart-3 | 0.72 | 0.16 | 70 | 0.78 | 0.18 | 70 | Warning (amber) |
| Chart-4 | 0.5 | 0.2 | 25 | 0.58 | 0.19 | 22 | Destructive |
| Destructive | 0.5 | 0.2 | 25 | 0.58 | 0.19 | 22 | Crimson red |
| Sidebar | 0.12 | 0.01 | 250 | 0.12 | 0.01 | 250 | Dark anchor |

## Typography
**Display/UI**: General Sans 400–700 (geometric precision) | **Body**: DM Sans 400–700 (refined readability) | **Mono**: JetBrains Mono 400–700 (ledgers)

## Shape & Spacing
Border-radius: 8px (default), 6px (compact), 24px (modals). Spacing: 4px grid (tables), 8px rhythm (UI). Shadows: `shadow-subtle` (cards), `shadow-elevated` (overlays).

## Structural Zones

| Zone | Background | Border | Shadow | Purpose |
|------|------------|--------|--------|----------|
| Header | `bg-card` | `border-b` | None | Top anchor |
| Sidebar | `bg-sidebar` | Right `border` | Inset | Nav pillar |
| Card | `bg-card` | `border` | `shadow-subtle` | Data container |
| KPI | `bg-card` | `border` | `shadow-elevated` | Metrics |
| Table | `bg-card` | Striped rows | None | Dense data |
| Modal | `bg-background/80` blur | Inset `border` | `shadow-elevated` | Focus |
| Footer | `bg-muted/5` | `border-t` | None | Info anchor |

## Component Patterns
**Buttons**: Primary (indigo bg), Secondary (outline), Destructive (red), Ghost. **Inputs**: Subtle border, focus ring indigo, muted placeholder. **Tables**: Alternating rows (none → `bg-muted/5`), hover `bg-muted/10`. **Badges**: Pill-shaped, semantic color + icon. **Notifications**: Slide-up from bottom-right, auto-dismiss.

## Motion
Default: `transition-smooth` (0.3s cubic-bezier(0.4, 0, 0.2, 1)). **Entry**: `fade-in`, `slide-up` (0.3s). **Hover**: Opacity shift (0.05) or shadow, no scale. **Theme toggle**: CSS variable cross-fade.

## Accessibility
**Contrast**: AA+ both modes (L diff ≥0.7). **Mobile**: Sidebar collapse <640px, table horizontal scroll. **Dark-mode**: Intentional, tuned for low-light work. **Loading**: Skeleton animation (no spinners). **Empty**: Icons + CTA.

## Signature Detail
Role-based visual hierarchy. Permission-sensitive UI: unapproved buttons fade 40% with lock icon. Approval workflow creates visual momentum — each step semantic-colored. Financial tables: zero noise, borders only where structure demands.

## Anti-Patterns Rejected
No purple gradients, startup neon, bounce animations, playful tone, default shadows, rounded pills (except badges), generic corporate blue, full-page backgrounds, spinners.

## Assets
Logos/branding in `src/frontend/public/assets/images/`. Icons: lucide-react 2x2, semantic color inheritance. Illustrations: None (data-centric app).
