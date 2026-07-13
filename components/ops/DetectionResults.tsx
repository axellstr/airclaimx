'use client'

import { useState } from 'react'
import { Camera, Expand, Flag, FlagOff } from 'lucide-react'
import { toast } from 'sonner'

import { EmptyState } from '@/components/shared/EmptyState'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useDetections } from '@/hooks/useDetections'
import { SEVERITY_COLORS } from '@/lib/constants'
import { mockApi } from '@/lib/mock-api'
import { cn, formatDate } from '@/lib/utils'
import type { Detection } from '@/types/detection'
import type { Media } from '@/types/media'

interface DetectionResultsProps {
  media: Media[]
  isLoading?: boolean
}

function FlagDetectionButton({ detection }: { detection: Detection }) {
  const flagged = detection.flaggedIncorrect
  const label = flagged ? 'Remove flag' : 'Flag incorrect'

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant={flagged ? 'secondary' : 'ghost'}
          className="h-7 w-7 shrink-0"
          aria-label={label}
          onClick={async () => {
            try {
              const next = !flagged
              await mockApi.updateDetection(detection.id, {
                flaggedIncorrect: next,
              })
              toast.success(next ? 'Detection flagged' : 'Flag removed', {
                description: detection.label,
              })
            } catch (error) {
              toast.error('Could not update detection', {
                description:
                  error instanceof Error ? error.message : 'Please try again.',
              })
            }
          }}
        >
          {flagged ? (
            <FlagOff className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <Flag className="h-3.5 w-3.5" aria-hidden />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  )
}

function DetectionRow({ detection }: { detection: Detection }) {
  return (
    <li
      className={cn(
        'flex items-center gap-1.5 rounded-md border border-surface-border bg-surface-base px-2 py-1.5',
        detection.flaggedIncorrect && 'opacity-60',
      )}
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'truncate text-xs font-semibold',
              detection.flaggedIncorrect && 'line-through',
            )}
          >
            {detection.label}
          </span>
          <span className="shrink-0 font-mono text-[10px] tabular-nums text-content-muted">
            {Math.round(detection.confidence * 100)}%
          </span>
        </div>
        <span
          className={cn(
            'inline-flex rounded-full border px-1.5 py-px text-[10px] font-bold capitalize',
            SEVERITY_COLORS[detection.severity],
          )}
        >
          {detection.severity}
        </span>
      </div>
      <FlagDetectionButton detection={detection} />
    </li>
  )
}

function CaptureDetectionCard({
  mediaItem,
  index,
}: {
  mediaItem: Media
  index: number
}) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const { detections, isLoading } = useDetections(mediaItem.id)
  const previewUrl = mediaItem.url
  const thumbnailUrl = mediaItem.thumbnailUrl ?? mediaItem.url

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-surface-border bg-surface-card">
      <button
        type="button"
        className="group/image relative aspect-[4/3] w-full cursor-zoom-in bg-surface-base text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
        onClick={() => setPreviewOpen(true)}
        aria-label={`View full image: ${mediaItem.filename}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={`Inspection capture ${index + 1}`}
          className="h-full w-full object-cover transition-opacity group-hover/image:opacity-90"
        />
        <span
          className="pointer-events-none absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md bg-black/55 text-white opacity-80 transition-opacity group-hover/image:opacity-100"
          aria-hidden
        >
          <Expand className="h-3.5 w-3.5" />
        </span>
      </button>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-5xl gap-0 overflow-hidden p-0 sm:max-w-5xl">
          <DialogHeader className="border-b border-surface-border px-4 py-3 text-left">
            <DialogTitle className="truncate pr-8">{mediaItem.filename}</DialogTitle>
            <DialogDescription>{formatDate(mediaItem.uploadedAt)}</DialogDescription>
          </DialogHeader>
          <div className="bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={`Inspection capture ${index + 1}`}
              className="max-h-[80vh] w-full object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex flex-1 flex-col gap-2 border-t border-surface-border p-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-content-primary">
            {mediaItem.filename}
          </p>
          <p className="text-xs text-content-muted">
            {formatDate(mediaItem.uploadedAt)}
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-4">
            <LoadingSpinner />
          </div>
        ) : detections.length === 0 ? (
          <p className="text-xs text-content-muted">No detections.</p>
        ) : (
          <ul className="space-y-1.5">
            {detections.map((detection) => (
              <DetectionRow key={detection.id} detection={detection} />
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

export function DetectionResults({ media, isLoading = false }: DetectionResultsProps) {
  if (isLoading) {
    return <LoadingSpinner />
  }

  if (media.length === 0) {
    return (
      <EmptyState
        icon={Camera}
        message="No inspection photos uploaded yet."
      />
    )
  }

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-content-muted">
        Detection results
      </h2>

      <TooltipProvider delayDuration={300}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {media.map((item, index) => (
            <CaptureDetectionCard key={item.id} mediaItem={item} index={index} />
          ))}
        </div>
      </TooltipProvider>
    </section>
  )
}
