# STYLING.md — airclaim-frontend

> Reference document. Describes the design system, Tailwind conventions, colour tokens, typography, and styling rules for AirClaim X.

---

## Design Principles

- **Dark by default** — the ops dashboard is used in field environments; dark UI reduces eye strain
- **High information density** — operators need to see many missions at once; avoid wasted space
- **Clear hierarchy** — primary actions are always obvious; destructive actions require confirmation
- **Functional over decorative** — no animations for their own sake; motion only where it communicates state

---

## Tailwind Config

Custom tokens defined in `tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand
        brand: {
          DEFAULT: '#00b4d8',
          dark:    '#0077b6',
          light:   '#90e0ef',
        },
        // Surface
        surface: {
          base:    '#0a0a0f',
          card:    '#13131f',
          elevated:'#1a1a2e',
          border:  '#1e1e2e',
        },
        // Text
        content: {
          primary:   '#ffffff',
          secondary: '#a0aec0',
          muted:     '#555577',
        },
        // Status
        status: {
          pending:    '#f6ad55',
          flying:     '#63b3ed',
          processing: '#d6bcfa',
          done:       '#68d391',
          denied:     '#fc8181',
        },
        // Severity
        severity: {
          high:   '#fc8181',
          medium: '#f6ad55',
          low:    '#68d391',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
}

export default config
```

---

## Colour Usage

### Backgrounds
| Token | Hex | Usage |
|---|---|---|
| `surface-base` | `#0a0a0f` | Page background |
| `surface-card` | `#13131f` | Cards, panels, tables |
| `surface-elevated` | `#1a1a2e` | Hover states, active rows, dropdowns |
| `surface-border` | `#1e1e2e` | Borders, dividers, table lines |

### Brand
| Token | Hex | Usage |
|---|---|---|
| `brand` | `#00b4d8` | Primary CTA buttons, links, active states, highlights |
| `brand-dark` | `#0077b6` | Hover state for brand elements |
| `brand-light` | `#90e0ef` | Subtle accents, secondary labels |

### Status colours
Used only for status badges and indicators — never for general UI decoration.

```tsx
// Use the STATUS_COLORS map from lib/constants.ts
// Never hardcode status colours inline
```

---

## Typography

### Scale
| Class | Size | Usage |
|---|---|---|
| `text-xs` | 12px | Meta labels, timestamps, helper text |
| `text-sm` | 14px | Table rows, form labels, secondary text |
| `text-base` | 16px | Body text, card content |
| `text-lg` | 18px | Card titles, section headings |
| `text-xl` | 20px | Page titles |
| `text-2xl+` | 24px+ | Stat numbers, hero text only |

### Font weights
- `font-normal` — body text
- `font-medium` — labels, nav items
- `font-semibold` — card titles, table headers
- `font-bold` — page titles, primary actions, stat numbers

### Monospace
Use `font-mono` for: mission IDs, claim references, confidence scores, API-related values.

```tsx
<span className="font-mono text-sm text-brand">#ACX-0014</span>
```

---

## Spacing

Use Tailwind's default spacing scale. Common patterns:

| Usage | Class |
|---|---|
| Page padding | `p-6` |
| Card padding | `p-4` or `p-5` |
| Between sections | `space-y-6` |
| Between cards in a grid | `gap-4` |
| Between label and input | `mb-1.5` |
| Between form groups | `mb-4` |

Never use arbitrary spacing values (`p-[13px]`) unless absolutely necessary.

---

## Component Patterns

### Card
```tsx
<div className="bg-surface-card border border-surface-border rounded-card p-4">
  ...
</div>
```

### Page header
```tsx
<div className="flex items-center justify-between mb-6">
  <h1 className="text-xl font-bold text-white">
    Inspections
    <span className="text-sm font-normal text-content-muted ml-2">14 total</span>
  </h1>
  <Button>+ New Inspection</Button>
</div>
```

### Section label
```tsx
<p className="text-xs font-semibold tracking-widest uppercase text-content-muted mb-2">
  Detection Results
</p>
```

### Table
```tsx
<div className="bg-surface-card border border-surface-border rounded-card overflow-hidden">
  <table className="w-full">
    <thead>
      <tr className="bg-surface-base border-b border-surface-border">
        <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider uppercase text-content-muted">
          Address
        </th>
      </tr>
    </thead>
    <tbody>
      <tr className="border-b border-surface-border hover:bg-surface-elevated transition-colors">
        <td className="px-4 py-3 text-sm text-content-secondary">...</td>
      </tr>
    </tbody>
  </table>
</div>
```

---

## Buttons

Three variants only:

```tsx
// Primary — main CTA
<Button className="bg-brand text-black font-bold hover:bg-brand-dark">
  Submit Request
</Button>

// Outline — secondary action
<Button variant="outline" className="border-brand text-brand hover:bg-brand/10">
  Cancel
</Button>

// Destructive — irreversible actions only
<Button variant="destructive">
  Deny Mission
</Button>
```

---

## Status Badges

```tsx
// components/shared/StatusBadge.tsx
const variants: Record<MissionStatus, string> = {
  pending:    'bg-amber-950 text-amber-400 border-amber-900',
  approved:   'bg-blue-950 text-blue-400 border-blue-900',
  flying:     'bg-sky-950 text-sky-400 border-sky-900',
  processing: 'bg-purple-950 text-purple-400 border-purple-900',
  review:     'bg-orange-950 text-orange-400 border-orange-900',
  done:       'bg-green-950 text-green-400 border-green-900',
  denied:     'bg-red-950 text-red-400 border-red-900',
}

// Usage
<span className={`text-xs font-bold px-2 py-1 rounded-full border ${variants[status]}`}>
  {status}
</span>
```

---

## Responsive Breakpoints

AirClaim X is primarily a desktop application. The client portal should be usable on tablet. The ops dashboard is desktop-only.

| Breakpoint | Width | Target |
|---|---|---|
| `sm` | 640px | Mobile (client portal only) |
| `md` | 768px | Tablet (client portal) |
| `lg` | 1024px | Desktop (all) |
| `xl` | 1280px | Wide desktop (ops dashboard) |

Default layout is desktop. Use `md:` and `sm:` prefixes to adjust for smaller screens on client portal pages only.

---

## Icons

**Lucide React** — consistent icon set, tree-shakeable.

```tsx
import { CheckCircle, XCircle, Clock, Plane } from 'lucide-react'

<CheckCircle className="w-4 h-4 text-status-done" />
```

No emoji in production UI. Emoji only in empty states and dev/testing context.

---

## Animations

Keep it minimal. Allowed:

- `transition-colors` on hover states
- `transition-opacity` on loading states
- shadcn/ui built-in dialog/dropdown animations (keep defaults)
- Subtle one-shot entrance animations (`animate-in fade-in slide-in-from-bottom-2`, ≤300ms) on content that appears after a state change (rows, cards, report views)
- Purposeful state-communication motion (live pulse dots, flight simulation) — must respect `prefers-reduced-motion`

Not allowed for MVP:
- Page transitions
- Skeleton loaders (use `LoadingSpinner` instead)
- Scroll-triggered animations
