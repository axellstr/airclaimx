'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { AlertTriangle, InboxIcon, SearchX } from 'lucide-react'

import { InspectionRow } from '@/components/client/InspectionRow'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorMessage } from '@/components/shared/ErrorMessage'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group'
import { INSPECTION_TYPE_LABELS } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import type { Mission, MissionStatus } from '@/types/mission'

type InspectionFilter = 'all' | 'pending' | 'in_progress' | 'done'

interface InspectionTableProps {
  missions: Mission[]
  isLoading?: boolean
  error?: Error | null
}

const inProgressStatuses = new Set<MissionStatus>([
  'approved',
  'flying',
  'processing',
  'review',
])

const filters: { id: InspectionFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done', label: 'Completed' },
]

function filterMissions(
  missions: Mission[],
  filter: InspectionFilter,
): Mission[] {
  switch (filter) {
    case 'pending':
      return missions.filter((mission) => mission.status === 'pending')
    case 'in_progress':
      return missions.filter((mission) => inProgressStatuses.has(mission.status))
    case 'done':
      return missions.filter((mission) => mission.status === 'done')
    default:
      return missions
  }
}

function sortMissions(missions: Mission[]): Mission[] {
  return [...missions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

function InspectionCard({ mission }: { mission: Mission }) {
  return (
    <Card className="animate-in fade-in slide-in-from-bottom-2 border-surface-border bg-surface-card duration-300">
      <CardHeader className="space-y-2 p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/dashboard/${mission.id}`}
            className="font-mono text-sm font-semibold text-brand hover:underline"
          >
            {mission.id}
          </Link>
          <StatusBadge status={mission.status} size="sm" />
        </div>
        <div className="flex items-start gap-2 text-sm text-content-secondary">
          {mission.urgency === 'urgent' && (
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-status-pending"
              aria-label="Urgent"
            />
          )}
          <span>{mission.address}</span>
        </div>
      </CardHeader>
      <CardContent className="flex items-center justify-between p-4 pt-0 text-xs text-content-muted">
        <span>{INSPECTION_TYPE_LABELS[mission.inspectionType]}</span>
        <span>{formatDate(mission.createdAt)}</span>
      </CardContent>
    </Card>
  )
}

export function InspectionTable({
  missions,
  isLoading = false,
  error = null,
}: InspectionTableProps) {
  const [filter, setFilter] = useState<InspectionFilter>('all')

  const filteredMissions = useMemo(
    () => sortMissions(filterMissions(missions, filter)),
    [missions, filter],
  )

  if (isLoading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error.message} />

  if (!missions.length) {
    return (
      <div className="space-y-4">
        <EmptyState
          icon={InboxIcon}
          message="No inspections yet. Submit your first request to get started."
        />
        <div className="flex justify-center">
          <Button asChild>
            <Link href="/request">New inspection request</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <ToggleGroup
        type="single"
        value={filter}
        onValueChange={(value) => value && setFilter(value as InspectionFilter)}
        className="flex flex-wrap justify-start gap-2"
        aria-label="Filter inspections"
      >
        {filters.map((item) => (
          <ToggleGroupItem
            key={item.id}
            value={item.id}
            className="rounded-full border border-surface-border px-3 py-1 text-xs font-semibold data-[state=on]:border-brand data-[state=on]:bg-brand/10 data-[state=on]:text-brand"
            aria-pressed={filter === item.id}
          >
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {!filteredMissions.length ? (
        <EmptyState
          icon={SearchX}
          message="No inspections match this filter."
        />
      ) : (
        <>
          <div className="grid gap-3 md:hidden">
            {filteredMissions.map((mission) => (
              <InspectionCard key={mission.id} mission={mission} />
            ))}
          </div>

          <div className="hidden overflow-hidden rounded-card border border-surface-border bg-surface-card md:block">
            <Table>
              <TableCaption className="sr-only">
                List of inspection missions with status and actions
              </TableCaption>
              <TableHeader>
                <TableRow className="border-surface-border bg-surface-base hover:bg-surface-base">
                  <TableHead>Mission ID</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMissions.map((mission) => (
                  <InspectionRow key={mission.id} mission={mission} />
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  )
}
