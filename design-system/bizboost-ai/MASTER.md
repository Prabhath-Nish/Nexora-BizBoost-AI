# BizBoost AI — Design System Master (`MASTER.md`)

Generated and customized via `ui-ux-pro-max` for **BizBoost AI** (Small Business Growth & Management SaaS).

## 1. Color Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-primary-navy` | `#172554` | Sidebar active states, primary headings, primary brand buttons |
| `--color-secondary-blue` | `#2563EB` | Interactive links, AI badges, focus rings, secondary CTAs, chart series |
| `--color-success-green` | `#16A34A` | In-stock badges, paid status, income bars, positive trends |
| `--color-warning-orange` | `#F59E0B` | Low-stock badges, partial payment, medium priority alerts |
| `--color-critical-red` | `#DC2626` | Out-of-stock badges, unpaid overdue, expense bars, destructive actions |
| `--color-bg` | `#F8FAFC` | Main application canvas background |
| `--color-surface` | `#FFFFFF` | Card, modal, table, sidebar, and topbar backgrounds |
| `--color-text-primary` | `#0F172A` | Primary body text, KPI values, headings |
| `--color-text-secondary` | `#64748B` | Captions, metadata, table headers, helper text |
| `--color-border` | `#E2E8F0` | Hairline 1px borders on cards, inputs, tables, and dividers |

## 2. Typography
- **Font Family:** `Inter`, system-ui, -apple-system, sans-serif
- **Numeric Alignment:** `tabular-nums` on all LKR currency amounts, stock quantities, and dates.
- **Scale:**
  - Page Title: `24px` (`1.5rem`), `font-semibold` (`600`), `tracking-tight`
  - Section Title: `16px` (`1rem`), `font-semibold` (`600`)
  - KPI Value: `24px`–`28px`, `font-bold` (`700`), `tabular-nums`
  - Body / Table Cell: `14px` (`0.875rem`), `font-normal` (`400`)
  - Caption / Label: `12px` (`0.75rem`), `font-medium` (`500`)

## 3. Layout & Spacing
- **Breakpoints:** `375px` (Mobile), `768px` (Tablet), `1280px` (Laptop), `1440px` (Desktop).
- **Sidebar:** Fixed `256px` (`w-64`) on desktop, collapsible to `72px` (`w-[72px]`), slide-over drawer on mobile/tablet (`< lg`).
- **Top Bar:** Sticky `64px` (`h-16`) header with breadcrumb/title, search, business switcher, notification bell, and avatar.
- **Cards:** `rounded-xl` (`12px`), `bg-white`, `border border-[#E2E8F0]`, `shadow-xs`, `p-5` (`20px`).

## 4. UI/UX Pro Max Pre-Delivery Checklist
- [x] No emojis as icons — use `lucide-react` SVG icons exclusively.
- [x] `cursor-pointer` on all interactive buttons, tabs, and clickable rows.
- [x] Smooth `150ms`–`200ms` transitions; respect `prefers-reduced-motion`.
- [x] Minimum `4.5:1` text contrast across all light-mode surfaces.
- [x] Visible `focus-visible` ring (`#2563EB`) for keyboard navigation.
- [x] Explicit `<label htmlFor>` on every form control.
- [x] Zero horizontal overflow at `375px` mobile width; touch targets ≥ `44px`.
