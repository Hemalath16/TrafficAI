# AI Traffic Management System — Design Brief

## Tone & Aesthetic
Command-center operational dashboard. Deep, dark, serious. Emergency dispatch aesthetic — air traffic control meets 911 dispatch room. High-density information surfaces. Zero decoration. Pure utility.

## Palette

| Token | Light OKLCH | Dark OKLCH | Purpose |
|-------|-------------|-----------|---------|
| Background | 0.96 0 0 | 0.12 0 0 | Primary surface, near-black |
| Foreground | 0.18 0 0 | 0.93 0 0 | Text, high contrast |
| Card | 0.98 0 0 | 0.16 0 0 | Data containers, elevated surfaces |
| Primary | 0.50 0.16 30 | 0.65 0.18 70 | UI controls, secondary accent (amber-toned) |
| Secondary | 0.35 0.18 65 | 0.55 0.22 25 | Emergency red, alerts |
| Accent | 0.65 0.18 70 | 0.70 0.12 130 | Approval/success state (green) |
| Destructive | 0.55 0.22 25 | 0.55 0.22 25 | Critical alerts, emergency routes |
| Muted | 0.90 0 0 | 0.20 0 0 | Inactive elements, low emphasis |
| Border | 0.88 0 0 | 0.22 0 0 | Dividers, card borders |

## Typography
- **Display**: General Sans (geometric, modern tech)
- **Body**: General Sans (same for consistency, operational focus)
- **Mono**: Geist Mono (data tables, vehicle IDs, operational numerals)
- **Scale**: Compact. Density > breathing room.

## Structural Zones

| Zone | Treatment | Purpose |
|------|-----------|---------|
| Header/Nav | `bg-card border-b border-border` | Tab navigation (Emergency, Control Panel, Traffic Police, User) |
| Map Section | `bg-card border border-border rounded-sm` | Live map with road segments, vehicle markers, congestion heatmap, route overlay |
| Alert Banner | `bg-destructive/5 border-destructive/50` | Popup notifications (amber warning, green approval, red emergency) |
| Data Tables | `bg-background` with `bg-muted/30` row hover | Dense vehicle status, approval queue, edge case list |
| Form Panels | `bg-card border border-border p-4` | Emergency request, login, vehicle selection |
| Status Badges | Inline `px-2 py-1` with dot indicator | Green (active), amber (warning), red (critical) |

## Components & Patterns
- **Status badges**: Inline-flex with colored dot + text label (`.badge-success`, `.badge-warning`, `.badge-error`)
- **Tables**: Monospace font, row-level hover state, minimal padding (compact data density)
- **Buttons**: Primary (amber), secondary (red emergency), muted (inactive)
- **Notifications**: Fixed top-right, slide-in animation, auto-dismiss after 10s
- **Map tiles**: Bordered cards with SVG/canvas road rendering, vehicle circles, congestion overlay
- **Form inputs**: `bg-input border-input` with `text-foreground`, tight padding

## Motion & Interactions
- **Transitions**: All 0.3s cubic-bezier(0.4, 0, 0.2, 1) — smooth, operational feel
- **Alerts**: Pulse effect on emergency notifications (2s infinite)
- **Notifications**: Slide in from top, opacity fade in 0.3s
- **Hover**: Subtle row highlight in tables (`bg-muted/30`), no elaborate transforms

## Signature Detail
Red emergency route overlay cuts bold through center of dark map. Monospace numerals on vehicle IDs signal operational/technical authority. Status dot indicators (green/amber/red circles) instantly communicate state without text parsing.

## Constraints
- Dark mode only (command-center aesthetic requires it)
- No light backgrounds for primary content
- Min contrast ratio AA+ (high-stress environment, readability critical)
- Compact spacing, dense tables — never airy
- Map always center-stage, data tables below
- Monospace for numerical/ID data
- Emergency red (#ef4444 equiv) reserved for critical alerts only
