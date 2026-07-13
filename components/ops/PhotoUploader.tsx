'use client'

import { useCallback, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { toast } from 'sonner'

import { ErrorMessage } from '@/components/shared/ErrorMessage'
import { Button } from '@/components/ui/button'
import { ACCEPTED_PHOTO_TYPES, MAX_UPLOAD_SIZE_BYTES } from '@/lib/constants'
import { mockApi } from '@/lib/mock-api'
import type { AddMediaInput } from '@/lib/mock-api'
import { cn } from '@/lib/utils'

interface PhotoUploaderProps {
  missionId: string
  onComplete?: () => void
}

interface PendingFile {
  file: File
  progress: number
  status: 'pending' | 'uploading' | 'done' | 'error'
}

const ACCEPTED_TYPES = new Set<string>(ACCEPTED_PHOTO_TYPES)

function validateFile(file: File): string | null {
  if (!ACCEPTED_TYPES.has(file.type)) {
    return `${file.name}: only JPG, PNG, and TIFF files are accepted.`
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return `${file.name}: file exceeds 20 MB limit.`
  }
  return null
}

function toMediaInput(file: File): AddMediaInput {
  return {
    filename: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  }
}

export function PhotoUploader({ missionId, onComplete }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([])
  const [isUploading, setIsUploading] = useState(false)

  const processFiles = useCallback(
  async (fileList: FileList | File[]) => {
    const files = Array.from(fileList)
    if (files.length === 0) return

    const errors: string[] = []
    const validFiles: File[] = []

    for (const file of files) {
      const error = validateFile(file)
      if (error) {
        errors.push(error)
      } else {
        validFiles.push(file)
      }
    }

    if (errors.length > 0) {
      setValidationError(errors.join(' '))
    } else {
      setValidationError(null)
    }

    if (validFiles.length === 0) return

    setIsUploading(true)
    setPendingFiles(
      validFiles.map((file) => ({
        file,
        progress: 0,
        status: 'pending' as const,
      })),
    )

    for (let index = 0; index < validFiles.length; index++) {
      setPendingFiles((current) =>
        current.map((item, itemIndex) =>
          itemIndex === index
            ? { ...item, status: 'uploading', progress: 0 }
            : item,
        ),
      )

      await new Promise<void>((resolve) => {
        let progress = 0
        const interval = window.setInterval(() => {
          progress += 20
          if (progress >= 100) {
            window.clearInterval(interval)
            setPendingFiles((current) =>
              current.map((item, itemIndex) =>
                itemIndex === index
                  ? { ...item, progress: 100, status: 'done' }
                  : item,
              ),
            )
            resolve()
            return
          }
          setPendingFiles((current) =>
            current.map((item, itemIndex) =>
              itemIndex === index ? { ...item, progress } : item,
            ),
          )
        }, 160)
      })
    }

    await mockApi.addMedia(
      missionId,
      validFiles.map((file) => toMediaInput(file)),
    )

    toast.success('Photos uploaded', {
      description: `${validFiles.length} file${validFiles.length === 1 ? '' : 's'} added to mission.`,
    })

    setIsUploading(false)
    setPendingFiles([])
    onComplete?.()
  },
  [missionId, onComplete],
)

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      setIsDragging(false)
      void processFiles(event.dataTransfer.files)
    },
    [processFiles],
  )

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) {
        void processFiles(event.target.files)
      }
      event.target.value = ''
    },
    [processFiles],
  )

  return (
    <div className="space-y-4">
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-10 transition-colors',
          isDragging
            ? 'border-brand bg-brand/5'
            : 'border-surface-border bg-surface-base',
        )}
      >
        <Upload className="mb-3 h-8 w-8 text-content-muted" />
        <p className="text-sm font-medium text-content-primary">
          Drag and drop inspection photos
        </p>
        <p className="mt-1 text-xs text-content-muted">
          JPG, PNG, or TIFF — max 20 MB each
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
        >
          Choose files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_PHOTO_TYPES.join(',')}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {validationError && <ErrorMessage message={validationError} />}

      {pendingFiles.length > 0 && (
        <ul className="space-y-2">
          {pendingFiles.map((item) => (
            <li
              key={item.file.name}
              className="rounded-md border border-surface-border bg-surface-card px-3 py-2"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="truncate text-content-primary">{item.file.name}</span>
                <span className="text-xs text-content-muted">
                  {item.status === 'done' ? 'Done' : `${item.progress}%`}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-base">
                <div
                  className="h-full bg-brand transition-all duration-150"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
