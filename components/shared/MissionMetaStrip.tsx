import { AlertTriangle } from 'lucide-react'

import { INSPECTION_TYPE_LABELS } from '@/lib/constants'
import { cn, formatDate } from '@/lib/utils'
import type { Mission } from '@/types/mission'

interface MissionMetaStripProps {
  mission: Pick<
    Mission,
    'inspectionType' | 'createdAt' | 'urgency' | 'claimRef' | 'notes'
  >
  notesLabel?: string
  className?: string
}

function MetaCell({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-surface-elevated px-3 py-2.5 sm:px-4 sm:py-3">
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-content-muted">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-sm text-content-primary">{children}</dd>
    </div>
  )
}

export function MissionMetaStrip({
  mission,
  notesLabel = 'Notes',
  className,
}: MissionMetaStripProps) {
  const cells = [
  {
    key: 'type',
    label: 'Type',
    value: INSPECTION_TYPE_LABELS[mission.inspectionType],
  },
  {
    key: 'submitted',
    label: 'Submitted',
    value: formatDate(mission.createdAt),
  },
  {
    key: 'urgency',
    label: 'Urgency',
    value:
      mission.urgency === 'urgent' ? (
        <span className="inline-flex items-center gap-1 font-medium text-status-pending">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Urgent
        </span>
      ) : (
        'Normal'
      ),
  },
  ...(mission.claimRef
    ? [
        {
          key: 'claim',
          label: 'Claim ref',
          value: (
            <span className="font-mono text-brand">{mission.claimRef}</span>
          ),
        },
      ]
    : []),
  ]

  return (
    <section
      className={cn(
        'overflow-hidden rounded-card border border-surface-border bg-surface-card',
        className,
      )}
      aria-label="Mission details"
    >
      <dl
        className={cn(
          'grid gap-px bg-surface-border',
          cells.length >= 4
            ? 'grid-cols-2 sm:grid-cols-4'
            : 'grid-cols-2 sm:grid-cols-3',
        )}
      >
        {cells.map((cell) => (
          <MetaCell key={cell.key} label={cell.label}>
            {cell.value}
          </MetaCell>
        ))}
      </dl>

      {mission.notes && (
        <div className="border-t border-surface-border bg-surface-base px-3 py-2.5 sm:px-4 sm:py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-content-muted">
            {notesLabel}
          </p>
          <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-content-secondary">
            {mission.notes}
          </p>
        </div>
      )}
    </section>
  )
}
