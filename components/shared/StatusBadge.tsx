import { STATUS_BADGE_VARIANTS, STATUS_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { MissionStatus } from '@/types/mission'

interface StatusBadgeProps {
  status: MissionStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center rounded-full border font-bold',
        STATUS_BADGE_VARIANTS[status],
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2 py-1 text-xs',
      )}
      aria-label={`Status: ${STATUS_LABELS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
