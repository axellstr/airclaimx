import { cn } from '@/lib/utils'

interface ErrorMessageProps {
  message: string
  className?: string
}

export function ErrorMessage({ message, className }: ErrorMessageProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-400',
        className
      )}
      role="alert"
    >
      {message}
    </div>
  )
}
