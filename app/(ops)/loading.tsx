import { Skeleton } from '@/components/ui/skeleton'

export default function OpsLoading() {
  return (
    <div className="flex min-h-svh flex-col bg-surface-base">
      <Skeleton className="h-12 w-full rounded-none" />
      <div className="space-y-4 p-4 md:p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    </div>
  )
}
