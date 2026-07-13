import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface EmptyStateProps {
  message: string
  className?: string
  icon?: LucideIcon
}

export function EmptyState({ message, className, icon: Icon }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex animate-in fade-in slide-in-from-bottom-2 flex-col items-center justify-center rounded-card border border-surface-border bg-surface-card py-16 text-center duration-300',
        className,
      )}
    >
      {Icon && (
        <Icon className="mb-3 h-10 w-10 text-content-muted" aria-hidden />
      )}
      <p className="text-sm text-content-secondary">{message}</p>
    </div>
  )
}
