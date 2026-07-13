'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useMissions } from '@/hooks/useMissions'

const inProgressStatuses = new Set(['approved', 'flying', 'processing', 'review'])

function StatRow({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint: string
}) {
  return (
    <div className="flex flex-1 items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-white">
          {label}
        </p>
        <p className="mt-0.5 truncate text-xs text-content-muted">{hint}</p>
      </div>
      <span className="shrink-0 text-2xl font-bold tabular-nums text-content-primary">
        {value}
      </span>
    </div>
  )
}

export function SectionCards() {
  const { missions, isLoading } = useMissions()

  const stats = {
    total: missions.length,
    inProgress: missions.filter((mission) => inProgressStatuses.has(mission.status))
      .length,
    pending: missions.filter((mission) => mission.status === 'pending').length,
    completed: missions.filter((mission) => mission.status === 'done').length,
    urgent: missions.filter((mission) => mission.urgency === 'urgent').length,
  }

  return (
    <Card className="flex h-full flex-col border-0 shadow-none">
      <CardHeader>
        <CardTitle>Overview</CardTitle>
        <CardDescription>Request pipeline at a glance</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pb-6 pt-0">
        <div className="flex flex-1 flex-col">
          <StatRow
            label="Total"
            value={isLoading ? '—' : stats.total}
            hint="All submitted requests"
          />
          <StatRow
            label="In progress"
            value={isLoading ? '—' : stats.inProgress}
            hint="Flying, processing, or in review"
          />
          <StatRow
            label="Pending"
            value={isLoading ? '—' : stats.pending}
            hint="Awaiting operator sign-off"
          />
          <StatRow
            label="Completed"
            value={isLoading ? '—' : stats.completed}
            hint={
              stats.urgent > 0
                ? `${stats.urgent} urgent request${stats.urgent === 1 ? '' : 's'} in pipeline`
                : 'Reports ready to view'
            }
          />
        </div>
      </CardContent>
    </Card>
  )
}
