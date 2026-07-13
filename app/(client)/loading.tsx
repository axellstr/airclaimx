import { Skeleton } from '@/components/ui/skeleton'

export default function ClientLoading() {
  return (
    <div className="flex min-h-svh flex-col bg-surface-base">
      <Skeleton className="h-12 w-full rounded-none" />
      <div className="grid grid-cols-2 gap-4 p-4 lg:grid-cols-4 lg:p-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-card" />
        ))}
      </div>
      <Skeleton className="mx-4 h-64 rounded-card lg:mx-6" />
      <Skeleton className="m-4 h-48 rounded-card lg:m-6" />
    </div>
  )
}
