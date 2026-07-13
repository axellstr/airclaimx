import { Check, X } from 'lucide-react'

import { STATUS_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { MissionStatus } from '@/types/mission'

interface StatusStepperProps {
  status: MissionStatus
  /** Dots-only track for narrow sidebars */
  compact?: boolean
  /** Omit outer card chrome when nested inside another panel */
  embedded?: boolean
}

const LIFECYCLE_STEPS: MissionStatus[] = [
  'pending',
  'approved',
  'flying',
  'processing',
  'review',
  'done',
]

const SHORT_LABELS: Partial<Record<MissionStatus, string>> = {
  pending: 'Pending',
  approved: 'Approved',
  flying: 'Flight',
  processing: 'Process',
  review: 'Review',
  done: 'Done',
}

export function StatusStepper({
  status,
  compact = false,
  embedded = false,
}: StatusStepperProps) {
  if (status === 'denied') {
    return (
      <div className="rounded-card border border-red-900 bg-red-950/30 p-4">
        <div className="flex items-center gap-2 text-red-400">
          <X className="h-4 w-4" aria-hidden />
          <span className="text-sm font-semibold">Mission denied</span>
        </div>
        <p className="mt-2 text-xs text-content-secondary">
          This inspection request was not approved.
        </p>
      </div>
    )
  }

  const currentIndex = LIFECYCLE_STEPS.indexOf(status)
  const stepNumber = currentIndex + 1

  return (
    <div
      className={cn(
        'min-w-0',
        embedded
          ? undefined
          : 'rounded-card border border-surface-border bg-surface-card p-4',
      )}
      role="group"
      aria-label="Mission progress"
    >
      <div
        className={cn(
          'mb-3 flex items-center justify-between gap-2',
          compact ? 'mb-2' : 'mb-4 gap-3',
        )}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
          Progress
        </p>
        {!compact && (
          <p className="shrink-0 text-xs text-content-muted">
            Step{' '}
            <span className="font-mono tabular-nums text-content-primary">
              {stepNumber}
            </span>{' '}
            of {LIFECYCLE_STEPS.length}
          </p>
        )}
      </div>

      <ol
        className={cn(
          'flex min-w-0 items-center',
          compact
            ? 'gap-0.5'
            : 'overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        )}
        aria-label="Mission lifecycle"
      >
        {LIFECYCLE_STEPS.map((step, index) => {
          const isComplete = index < currentIndex
          const isCurrent = index === currentIndex
          const isUpcoming = index > currentIndex
          const label = compact
            ? SHORT_LABELS[step]
            : STATUS_LABELS[step]

          return (
            <li
              key={step}
              className={cn(
                'flex min-w-0 items-center',
                !compact && index < LIFECYCLE_STEPS.length - 1 && 'flex-1',
                compact && 'shrink-0',
              )}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div className="flex min-w-0 flex-col items-center gap-1.5">
                <span
                  aria-label={`${label}${
                    isComplete ? ', complete' : isCurrent ? ', current step' : ', upcoming'
                  }`}
                  className={cn(
                    'flex shrink-0 items-center justify-center rounded-full border font-bold transition-colors',
                    compact ? 'h-5 w-5 text-[9px]' : 'h-7 w-7 text-[11px]',
                    isComplete && 'border-brand bg-brand text-brand-foreground',
                    isCurrent &&
                      (compact
                        ? 'border-brand bg-brand/15 text-brand ring-1 ring-brand/40'
                        : 'border-brand bg-brand/15 text-brand ring-2 ring-brand/30 ring-offset-2 ring-offset-surface-card'),
                    isUpcoming && 'border-surface-border bg-surface-base text-content-muted',
                  )}
                >
                  {isComplete ? (
                    <Check className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} aria-hidden />
                  ) : (
                    <span aria-hidden="true">{index + 1}</span>
                  )}
                </span>

                {!compact && (
                  <span
                    className={cn(
                      'max-w-[4.5rem] text-center text-[10px] leading-tight sm:max-w-none sm:text-xs',
                      isCurrent && 'font-semibold text-brand',
                      isComplete && 'text-content-primary',
                      isUpcoming && 'text-content-muted',
                    )}
                  >
                    {label}
                  </span>
                )}
              </div>

              {index < LIFECYCLE_STEPS.length - 1 && (
                <div
                  className={cn(
                    'rounded-full',
                    compact
                      ? 'mx-px h-px w-2 shrink-0 sm:w-3'
                      : 'mx-1 h-0.5 min-w-3 flex-1 sm:mx-2',
                    index < currentIndex ? 'bg-brand' : 'bg-surface-border',
                  )}
                  aria-hidden
                />
              )}
            </li>
          )
        })}
      </ol>

      <p
        className={cn(
          'text-brand',
          compact
            ? 'mt-2 text-xs font-medium'
            : 'mt-3 text-sm font-medium sm:sr-only',
        )}
        role="status"
        aria-live="polite"
      >
        {compact ? (
          <>
            Step {stepNumber} of {LIFECYCLE_STEPS.length} — {STATUS_LABELS[status]}
          </>
        ) : (
          <>Current: {STATUS_LABELS[status]}</>
        )}
      </p>
    </div>
  )
}
