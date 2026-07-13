'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Crosshair,
  InboxIcon,
  SearchIcon,
} from 'lucide-react'

import { DenyMissionDialog } from '@/components/ops/DenyMissionDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorMessage } from '@/components/shared/ErrorMessage'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { MissionsMap } from '@/components/shared/MissionsMap'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group'
import { INSPECTION_TYPE_LABELS } from '@/lib/constants'
import { cn, formatDate } from '@/lib/utils'
import type { Mission, MissionStatus } from '@/types/mission'

type MissionFilter = 'all' | 'pending' | 'in_progress' | 'done'

interface MissionControlProps {
  missions: Mission[]
  isLoading?: boolean
  error?: Error | null
  onApprove: (id: string) => void | Promise<void>
  onDeny: (id: string, reason: string) => void | Promise<void>
}

const inProgressStatuses = new Set<MissionStatus>([
  'approved',
  'flying',
  'processing',
  'review',
])

const filters: { id: MissionFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
]

/** Triage order: pending first, then in-review, active flights, closed. */
const statusWeight: Record<MissionStatus, number> = {
  pending: 0,
  review: 1,
  approved: 2,
  flying: 2,
  processing: 2,
  done: 3,
  denied: 3,
}

function matchesFilter(mission: Mission, filter: MissionFilter): boolean {
  switch (filter) {
    case 'pending':
      return mission.status === 'pending'
    case 'in_progress':
      return inProgressStatuses.has(mission.status)
    case 'done':
      return mission.status === 'done'
    default:
      return true
  }
}

function matchesSearch(mission: Mission, query: string): boolean {
  if (!query) return true
  const haystack =
    `${mission.id} ${mission.address} ${mission.claimRef ?? ''}`.toLowerCase()
  return haystack.includes(query.toLowerCase())
}

function triageSort(a: Mission, b: Mission): number {
  const weight = statusWeight[a.status] - statusWeight[b.status]
  if (weight !== 0) return weight
  if (a.urgency !== b.urgency) return a.urgency === 'urgent' ? -1 : 1
  // Oldest waiting first within a triage bucket.
  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
}

/** CTA copy that pulls the operator toward the next step of the mission. */
function missionCtaLabel(status: MissionStatus): string {
  switch (status) {
    case 'approved':
      return 'Launch flight'
    case 'flying':
      return 'Watch live flight'
    case 'review':
      return 'Review report'
    default:
      return 'Open mission'
  }
}

function QueueCard({
  mission,
  isSelected,
  onSelect,
  onApprove,
  onDeny,
}: {
  mission: Mission
  isSelected: boolean
  onSelect: (id: string) => void
  onApprove: (id: string) => void
  onDeny: (id: string) => void
}) {
  return (
    <div
      onClick={() => onSelect(mission.id)}
      className={cn(
        'cursor-pointer rounded-card border bg-surface-card p-3 transition-colors',
        isSelected
          ? 'border-brand bg-brand/5'
          : 'border-surface-border hover:border-brand/40',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {mission.urgency === 'urgent' && (
            <AlertTriangle
              className="h-3.5 w-3.5 shrink-0 text-status-pending"
              aria-label="Urgent"
            />
          )}
          <Link
            href={`/ops/missions/${mission.id}`}
            onClick={(event) => event.stopPropagation()}
            className="font-mono text-sm font-semibold text-brand hover:underline"
          >
            {mission.id}
          </Link>
        </div>
        <StatusBadge status={mission.status} size="sm" />
      </div>

      <p className="mt-1.5 truncate text-sm text-content-secondary">
        {mission.address}
      </p>
      <div className="mt-1 flex items-center justify-between text-xs text-content-muted">
        <span>{INSPECTION_TYPE_LABELS[mission.inspectionType]}</span>
        <span>{formatDate(mission.createdAt)}</span>
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        {mission.status === 'pending' ? (
          <>
            <Button
              size="sm"
              className="h-7 flex-1 text-xs"
              onClick={(event) => {
                event.stopPropagation()
                onApprove(mission.id)
              }}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="h-7 flex-1 text-xs"
              onClick={(event) => {
                event.stopPropagation()
                onDeny(mission.id)
              }}
            >
              Deny
            </Button>
          </>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="h-7 flex-1 text-xs"
            asChild
          >
            <Link
              href={`/ops/missions/${mission.id}`}
              onClick={(event) => event.stopPropagation()}
            >
              {missionCtaLabel(mission.status)}
              <ArrowUpRight className="ml-1 h-3 w-3" aria-hidden />
            </Link>
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 shrink-0 p-0"
          aria-label={`Show ${mission.id} on map`}
          aria-pressed={isSelected}
          onClick={(event) => {
            event.stopPropagation()
            onSelect(mission.id)
          }}
        >
          <Crosshair className="h-3.5 w-3.5" aria-hidden />
        </Button>
      </div>
    </div>
  )
}

export function MissionControl({
  missions,
  isLoading = false,
  error = null,
  onApprove,
  onDeny,
}: MissionControlProps) {
  const [filter, setFilter] = useState<MissionFilter>('all')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [denyMissionId, setDenyMissionId] = useState<string | null>(null)

  const filteredMissions = useMemo(
    () =>
      missions
        .filter(
          (mission) =>
            matchesFilter(mission, filter) && matchesSearch(mission, search),
        )
        .sort(triageSort),
    [missions, filter, search],
  )

  const pendingCount = useMemo(
    () => missions.filter((mission) => mission.status === 'pending').length,
    [missions],
  )

  const selectedMission =
    filteredMissions.find((mission) => mission.id === selectedId) ?? null

  if (isLoading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error.message} className="m-6" />

  return (
    <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
      {/* Queue panel */}
      <aside
        aria-label="Mission queue"
        className="flex min-h-0 flex-1 flex-col border-t border-surface-border lg:w-[380px] lg:flex-none lg:border-r lg:border-t-0"
      >
        <div className="space-y-3 border-b border-surface-border p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-content-primary">
              Mission queue
            </h2>
            <p className="text-xs text-content-muted">
              {pendingCount} pending · {missions.length} total
            </p>
          </div>
          <div className="relative">
            <SearchIcon
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted"
              aria-hidden
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID, address, claim ref…"
              aria-label="Search missions"
              className="h-9 pl-9 text-sm"
            />
          </div>
          <ToggleGroup
            type="single"
            value={filter}
            onValueChange={(value) => value && setFilter(value as MissionFilter)}
            className="flex flex-wrap justify-start gap-2"
            aria-label="Filter mission queue"
          >
            {filters.map((item) => (
              <ToggleGroupItem
                key={item.id}
                value={item.id}
                className="h-auto rounded-full border border-surface-border px-3 py-1 text-xs font-semibold data-[state=on]:border-brand data-[state=on]:bg-brand/10 data-[state=on]:text-brand"
                aria-pressed={filter === item.id}
              >
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
          {!filteredMissions.length ? (
            <EmptyState
              icon={InboxIcon}
              message="No missions match this view."
              className="border-0 bg-transparent py-12"
            />
          ) : (
            filteredMissions.map((mission) => (
              <QueueCard
                key={mission.id}
                mission={mission}
                isSelected={mission.id === selectedId}
                onSelect={(id) =>
                  setSelectedId((current) => (current === id ? null : id))
                }
                onApprove={onApprove}
                onDeny={setDenyMissionId}
              />
            ))
          )}
        </div>
      </aside>

      {/* Map */}
      <div className="relative h-[280px] flex-none lg:h-auto lg:min-h-0 lg:flex-1">
        <MissionsMap
          missions={filteredMissions}
          selectedId={selectedId}
          onSelect={setSelectedId}
          className="h-full rounded-none border-0"
        />

        {selectedMission && (
          <div className="absolute bottom-3 right-3 hidden w-80 rounded-card border border-surface-border bg-surface-base/90 p-4 shadow-lg backdrop-blur-sm lg:block">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {selectedMission.urgency === 'urgent' && (
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 text-status-pending"
                    aria-label="Urgent"
                  />
                )}
                <span className="font-mono text-sm font-bold text-content-primary">
                  {selectedMission.id}
                </span>
              </div>
              <StatusBadge status={selectedMission.status} size="sm" />
            </div>
            <p className="mt-2 text-sm text-content-secondary">
              {selectedMission.address}
            </p>
            <p className="mt-1 text-xs text-content-muted">
              {INSPECTION_TYPE_LABELS[selectedMission.inspectionType]} · Submitted{' '}
              {formatDate(selectedMission.createdAt)}
            </p>
            <div className="mt-3 flex gap-2">
              {selectedMission.status === 'pending' && (
                <>
                  <Button
                    size="sm"
                    className="h-8 flex-1 text-xs"
                    onClick={() => onApprove(selectedMission.id)}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-8 flex-1 text-xs"
                    onClick={() => setDenyMissionId(selectedMission.id)}
                  >
                    Deny
                  </Button>
                </>
              )}
              <Button
                size="sm"
                variant="outline"
                className="h-8 flex-1 text-xs"
                asChild
              >
                <Link href={`/ops/missions/${selectedMission.id}`}>
                  {selectedMission.status === 'pending'
                    ? 'Open mission'
                    : missionCtaLabel(selectedMission.status)}
                  <ArrowUpRight className="ml-1 h-3 w-3" aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      <DenyMissionDialog
        missionId={denyMissionId}
        open={denyMissionId !== null}
        onOpenChange={(open) => {
          if (!open) setDenyMissionId(null)
        }}
        onConfirm={async (id, reason) => {
          await onDeny(id, reason)
        }}
      />
    </div>
  )
}
