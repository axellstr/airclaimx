'use client'

import { useState } from 'react'
import { Camera, Expand } from 'lucide-react'

import { EmptyState } from '@/components/shared/EmptyState'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDate } from '@/lib/utils'
import type { Media } from '@/types/media'

interface PhotoGalleryProps {
  media: Media[]
}

function PhotoThumbnail({ item, index }: { item: Media; index: number }) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const thumbnailUrl = item.thumbnailUrl ?? item.url

  return (
    <>
      <button
        type="button"
        className="group/image relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-md border border-surface-border bg-surface-base text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base"
        onClick={() => setPreviewOpen(true)}
        aria-label={`View full image: ${item.filename}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={`Inspection photo ${index + 1}`}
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
            <DialogTitle className="truncate pr-8">{item.filename}</DialogTitle>
            <DialogDescription>{formatDate(item.uploadedAt)}</DialogDescription>
          </DialogHeader>
          <div className="bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.url}
              alt={`Inspection photo ${index + 1}`}
              className="max-h-[80vh] w-full object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function PhotoGallery({ media }: PhotoGalleryProps) {
  if (media.length === 0) {
    return (
      <EmptyState icon={Camera} message="No inspection photos available yet." />
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
        Inspection photos
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {media.map((item, index) => (
          <PhotoThumbnail key={item.id} item={item} index={index} />
        ))}
      </div>
    </div>
  )
}
