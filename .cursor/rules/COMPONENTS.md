# COMPONENTS.md — airclaim-frontend

> Reference document. Describes component patterns, conventions, and rules for the AirClaim X frontend.

---

## Component Categories

### `components/ui/`
Base UI primitives from shadcn/ui. Copied into the project and owned. Never edit these directly unless customising the design system. Examples: `Button`, `Badge`, `Dialog`, `Input`, `Table`.

### `components/client/`
Feature components specific to the client portal. These components know about `Mission`, `Report`, and `Media` types. They talk to the API via hooks.

### `components/ops/`
Feature components specific to the ops dashboard. These components have write access patterns — approving missions, uploading photos, editing reports.

### `components/shared/`
Used in both portals. Must be role-agnostic — they receive data as props and don't make their own API calls.

---

## Component Rules

### One component per file
No multi-component files. Each component has its own file named exactly after it.

### Props interface in the same file
```tsx
// Good
interface StatusBadgeProps {
  status: MissionStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  ...
}
```

### Named exports only
No default exports for components (except page.tsx and layout.tsx which Next.js requires).

```tsx
// Good
export function MissionQueue() { ... }

// Bad
export default function MissionQueue() { ... }
```

### No business logic in UI components
UI components receive data as props and emit events via callbacks. They do not fetch data or call APIs directly.

```tsx
// Good — dumb component
interface MissionRowProps {
  mission: Mission
  onApprove: (id: string) => void
  onDeny: (id: string) => void
}

export function MissionRow({ mission, onApprove, onDeny }: MissionRowProps) {
  return (
    <tr>
      <td>{mission.address}</td>
      <td><StatusBadge status={mission.status} /></td>
      <td>
        <button onClick={() => onApprove(mission.id)}>Approve</button>
      </td>
    </tr>
  )
}
```

```tsx
// Bad — fetching inside UI component
export function MissionRow({ id }: { id: string }) {
  const { data } = useSWR(`/missions/${id}`, fetcher) // ❌
  ...
}
```

### Keep components small
If a component exceeds ~120 lines, split it. Extract sub-components or move logic to a hook.

---

## Page Component Pattern

Pages are thin. They fetch data (server or client) and pass it to feature components.

```tsx
// app/(client)/dashboard/page.tsx
import { getMissions } from '@/lib/api'
import { InspectionTable } from '@/components/client/InspectionTable'
import { DashboardHeader } from '@/components/client/DashboardHeader'

export default async function DashboardPage() {
  const missions = await getMissions()

  return (
    <div className="p-6">
      <DashboardHeader total={missions.length} />
      <InspectionTable missions={missions} />
    </div>
  )
}
```

---

## Key Components Reference

### `StatusBadge`
Renders a coloured pill for mission status.

```tsx
<StatusBadge status="flying" />
<StatusBadge status="done" size="sm" />
```

Status → colour mapping lives in `lib/constants.ts`:
```ts
export const STATUS_COLORS: Record<MissionStatus, string> = {
  pending:    'bg-amber-900/40 text-amber-400',
  approved:   'bg-blue-900/40 text-blue-400',
  flying:     'bg-sky-900/40 text-sky-400',
  processing: 'bg-purple-900/40 text-purple-400',
  review:     'bg-orange-900/40 text-orange-400',
  done:       'bg-green-900/40 text-green-400',
  denied:     'bg-red-900/40 text-red-400',
}
```

---

### `PhotoUploader`
Ops-only. Drag and drop file upload with progress indicator.

- Accepts multiple files
- Validates file type (jpg, png, tiff only) and size (max 20MB per file)
- Shows upload progress per file
- On complete: triggers AI processing via `POST /missions/[id]/process`

```tsx
<PhotoUploader
  missionId={mission.id}
  onUploadComplete={() => refetch()}
/>
```

---

### `ReportViewer`
Client-only. Renders the inspection report for the client.

- PDF in an `<iframe>` with signed URL
- Photo gallery below with detection flags
- Sidebar: detection list + status stepper + operator notes
- Read-only — no edit actions

```tsx
<ReportViewer
  report={report}
  media={media}
  mission={mission}
/>
```

---

### `MissionQueue`
Ops-only. Table of all missions with inline approve/deny.

- Filters: All / Pending / In Progress / Done
- Urgent missions shown with a flag
- Approve/Deny buttons inline on pending rows
- Clicking a row navigates to `/ops/missions/[id]`

---

### `DetectionResults`
Ops-only. Shows AI detection output per photo after processing.

- Lists detections with label, confidence %, severity badge
- Groups by photo
- Operator can flag detections as incorrect (stored in DB, used for model retraining later)

---

## Loading and Error States

Every data-dependent component handles three states:

```tsx
export function InspectionTable({ missions, isLoading, error }) {
  if (isLoading) return <LoadingSpinner />
  if (error)     return <ErrorMessage message={error.message} />
  if (!missions.length) return <EmptyState message="No inspections yet." />

  return (
    <table>...</table>
  )
}
```

Never show a blank screen. Always show one of: loading, error, empty, or data.

---

## Forms

All forms use React Hook Form + Zod.

```tsx
'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  address:        z.string().min(5, 'Address is required'),
  inspectionType: z.enum(['accident', 'property', 'construction', 'solar']),
  urgency:        z.enum(['normal', 'urgent']),
  notes:          z.string().optional(),
  claimRef:       z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function RequestForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormValues) => {
    await api.post('/missions', data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      ...
    </form>
  )
}
```

---

## Accessibility

- All interactive elements are keyboard accessible
- Form inputs have associated `<label>` elements
- Status badges include `aria-label` with full status text
- Images include `alt` text — inspection photos use `alt="Inspection photo [n]"`
- Color is never the only indicator of state — always pair with text or icon
