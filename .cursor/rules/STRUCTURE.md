# STRUCTURE.md — airclaim-frontend

> Reference document. Describes the folder structure, file naming conventions, and code organisation for the AirClaim X frontend.

---

## Folder Structure

```
airclaim-frontend/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Route group — auth pages (no navbar)
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (client)/                 # Route group — client portal
│   │   ├── dashboard/
│   │   │   ├── page.tsx          # Inspection list
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Report view
│   │   ├── request/
│   │   │   └── page.tsx          # Submit inspection request
│   │   └── layout.tsx            # Client navbar + auth guard
│   │
│   ├── (ops)/                    # Route group — ops dashboard
│   │   ├── ops/
│   │   │   ├── missions/
│   │   │   │   ├── page.tsx      # Mission queue
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx  # Mission detail + photo upload
│   │   │   └── reports/
│   │   │       └── [id]/
│   │   │           └── page.tsx  # Report review + approve
│   │   └── layout.tsx            # Ops navbar + auth guard
│   │
│   ├── layout.tsx                # Root layout (fonts, providers)
│   ├── page.tsx                  # Root redirect → /login
│   └── globals.css               # Tailwind base + global resets
│
├── components/
│   ├── ui/                       # shadcn/ui components (owned, not imported)
│   │   ├── button.tsx
│   │   ├── badge.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── table.tsx
│   │   └── ...
│   │
│   ├── client/                   # Components used only in client portal
│   │   ├── InspectionTable.tsx
│   │   ├── InspectionRow.tsx
│   │   ├── RequestForm.tsx
│   │   ├── ReportViewer.tsx
│   │   ├── PhotoGallery.tsx
│   │   └── StatusStepper.tsx
│   │
│   ├── ops/                      # Components used only in ops dashboard
│   │   ├── MissionQueue.tsx
│   │   ├── MissionDetail.tsx
│   │   ├── PhotoUploader.tsx
│   │   ├── DetectionResults.tsx
│   │   ├── ReportReview.tsx
│   │   └── ApproveButton.tsx
│   │
│   └── shared/                   # Components used in both portals
│       ├── Navbar.tsx
│       ├── StatusBadge.tsx
│       ├── LoadingSpinner.tsx
│       ├── EmptyState.tsx
│       └── ErrorMessage.tsx
│
├── hooks/                        # Custom React hooks
│   ├── useAuth.ts                # Current user + role
│   ├── useMissions.ts            # SWR hook for mission list
│   ├── useMission.ts             # SWR hook for single mission
│   ├── useReport.ts              # SWR hook for report data
│   ├── useMissionSocket.ts       # WebSocket connection for live status
│   └── useUpload.ts              # File upload with progress
│
├── lib/                          # Utilities and config
│   ├── api.ts                    # fetch wrapper with auth headers
│   ├── supabase.ts               # Supabase client (browser)
│   ├── supabase-server.ts        # Supabase client (server components)
│   ├── utils.ts                  # cn(), formatDate(), formatAddress()
│   └── constants.ts              # Inspection types, status labels, colours
│
├── types/                        # TypeScript interfaces
│   ├── mission.ts
│   ├── report.ts
│   ├── media.ts
│   ├── detection.ts
│   └── user.ts
│
├── middleware.ts                 # Route protection by role
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
└── .env.local
```

---

## Naming Conventions

### Files and folders
- Pages: `page.tsx` (Next.js convention)
- Layouts: `layout.tsx`
- Components: `PascalCase.tsx` — e.g. `MissionQueue.tsx`
- Hooks: `camelCase.ts` prefixed with `use` — e.g. `useMissions.ts`
- Utilities: `camelCase.ts` — e.g. `api.ts`, `utils.ts`
- Types: `camelCase.ts` — e.g. `mission.ts`

### Components
- One component per file
- Component name matches filename exactly
- Props interface defined in the same file, named `[ComponentName]Props`

```tsx
// MissionQueue.tsx
interface MissionQueueProps {
  missions: Mission[]
  onApprove: (id: string) => void
}

export function MissionQueue({ missions, onApprove }: MissionQueueProps) {
  ...
}
```

### Types
- Interfaces over `type` aliases for object shapes
- Enums for fixed value sets (status, roles, inspection types)

```ts
// types/mission.ts
export interface Mission {
  id: string
  clientId: string
  status: MissionStatus
  inspectionType: InspectionType
  address: string
  lat: number
  lng: number
  urgency: 'normal' | 'urgent'
  notes?: string
  createdAt: string
  approvedAt?: string
  completedAt?: string
}

export type MissionStatus =
  | 'pending'
  | 'approved'
  | 'flying'
  | 'processing'
  | 'review'
  | 'done'
  | 'denied'

export type InspectionType =
  | 'accident'
  | 'property'
  | 'construction'
  | 'solar'
```

---

## Route Groups

Two separate route groups with separate layouts and auth guards:

| Group | Routes | Who sees it |
|---|---|---|
| `(auth)` | `/login` | Everyone (unauthenticated) |
| `(client)` | `/dashboard`, `/dashboard/[id]`, `/request` | Role: `client` |
| `(ops)` | `/ops/missions`, `/ops/missions/[id]`, `/ops/reports/[id]` | Role: `operator` or `admin` |

---

## Auth Guard Pattern

Each layout handles its own role check:

```tsx
// app/(client)/layout.tsx
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/supabase-server'

export default async function ClientLayout({ children }) {
  const user = await getUser()
  if (!user || user.role !== 'client') redirect('/login')
  return <>{children}</>
}
```

---

## Data Fetching Pattern

### Server Components (default)
```tsx
// app/(client)/dashboard/page.tsx
import { api } from '@/lib/api'

export default async function DashboardPage() {
  const missions = await api.get('/missions')
  return <InspectionTable missions={missions} />
}
```

### Client Components (when interactivity needed)
```tsx
'use client'
import useSWR from 'swr'
import { fetcher } from '@/lib/api'

export function MissionQueue() {
  const { data, error, isLoading } = useSWR('/missions', fetcher)
  ...
}
```

---

## Import Aliases

Configured in `tsconfig.json`:

```json
{
  "paths": {
    "@/*": ["./*"]
  }
}
```

Always use `@/` imports. No relative `../../` imports.

```ts
// Good
import { Mission } from '@/types/mission'
import { StatusBadge } from '@/components/shared/StatusBadge'

// Bad
import { Mission } from '../../../types/mission'
```
