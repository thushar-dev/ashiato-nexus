# 03 — Design System

## Palette direction from the supplied color reference
The uploaded color-reference PDF is *A Dictionary of Color Combinations*. Its indexed swatches include Slate Color, Nile Blue, Cobalt Green, Sea Green, Ivory Buff, Pale Lemon Yellow and Neutral Gray. Use these named swatches as the visual inspiration for a calm, institutional, premium palette. The following HEX values are practical screen approximations, not colorimetrically exact conversions of the printed CMYK swatches.

## Recommended tokens
| Token | HEX | Usage |
|---|---|---|
| `--ink` | `#172B3A` | Primary text / deep surfaces |
| `--slate` | `#314B5A` | Slate Color-inspired navigation |
| `--deep-blue` | `#203C50` | Dark hero / dark mode |
| `--nile` | `#9DBFC1` | Soft cool secondary |
| `--sea-green` | `#6F9F91` | Calm positive / secondary accent |
| `--teal` | `#247A70` | Primary action |
| `--ivory` | `#F4F0E5` | Warm page background |
| `--paper` | `#FCFBF7` | Cards / light surfaces |
| `--lemon` | `#E8D98B` | Rare highlight / attention |
| `--neutral` | `#8C9698` | Muted text / borders |
| `--danger` | `#B9574D` | Destructive / critical status |
| `--warning` | `#B7833E` | Warning status |

Dark mode should use deep blue / slate surfaces with warm off-white text and restrained teal accents. Light mode should use warm paper backgrounds, white/ivory cards, ink text and teal primary actions.

Do not use bright neon gradients, purple-blue AI clichés, excessive glassmorphism or gradients on every card.

## Typography
- Use `Inter` or `Manrope` for UI; optionally `DM Sans` for body.
- Use a clear type scale: 12 / 14 / 16 / 20 / 24 / 32 / 40.
- Use tabular numerals for KPI values.
- Keep body text 14–16px minimum on desktop and comfortable on mobile.
- Avoid oversized headings on operational pages.

## Layout
- Desktop content max width: 1440px.
- Sidebar: 248–264px expanded; collapsible.
- Top bar: 64–72px.
- Use 8px spacing rhythm.
- Cards: 12–16px radius; subtle border; restrained shadow.
- Use a 12-column grid for dashboards.
- Mobile: single-column cards, compact charts, sticky primary actions.

## Motion and interaction
Use Motion (Framer Motion) for purposeful transitions:
- Page transitions: subtle 140–220ms fade/translate.
- Card hover: 2–4px lift, slight shadow increase.
- Button hover: color / elevation transition, no scale larger than 1.02.
- Sidebar: smooth collapse / expand.
- Charts: animate on first reveal, not on every rerender.
- QR scanner: scanning line / focus frame, with reduced-motion fallback.
- Timeline: animate progress when state changes.
- Success: concise checkmark animation.
- Skeletons: low-contrast shimmer or pulse.
- Campus map: pan / zoom with clear focus and reset controls.

Honor `prefers-reduced-motion`. Avoid parallax, constant floating elements, cursor-following effects and animation that delays task completion.

## Avoid the "AI-generated template" look
- No generic purple gradient hero.
- No endless identical rounded cards.
- No random blobs, floating orbs or glowing borders.
- No fake activity feeds or fabricated customer testimonials.
- Use specific campus language, believable workflows, realistic empty states and purposeful data visualization.
- Use consistent icon stroke weight and a small icon set.
- Use real product copy; do not fill every section with "Unlock the power of AI".
- Keep AI as a capability inside the product, not the entire visual identity.

## Component inventory
ApplicationShell, Sidebar, Topbar, Breadcrumbs, RoleSwitcher (demo only), PageHeader, KPIStat, DataTable, FilterBar, SearchInput, StatusBadge, EmptyState, ErrorState, Skeleton, ConfirmDialog, Toast, Drawer, Modal, FormField, DateRangePicker, ChartCard, Timeline, QRPass, QRScanner, AssetConditionPanel, Checklist, BriefingCard, CopilotPanel, CampusMap.

[Previous](02_INFORMATION_ARCHITECTURE.md) · [Documentation index](README.md) · [Next](04_TECH_ARCHITECTURE.md)
