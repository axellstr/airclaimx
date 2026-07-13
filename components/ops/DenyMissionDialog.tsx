'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FormField } from '@/components/shared/FormField'

const denySchema = z.object({
  reason: z
    .string()
    .min(10, 'Denial reason must be at least 10 characters')
    .max(500, 'Reason must be 500 characters or fewer'),
})

type DenyFormValues = z.infer<typeof denySchema>

interface DenyMissionDialogProps {
  missionId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (missionId: string, reason: string) => Promise<void>
}

export function DenyMissionDialog({
  missionId,
  open,
  onOpenChange,
  onConfirm,
}: DenyMissionDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DenyFormValues>({
    resolver: zodResolver(denySchema),
    defaultValues: { reason: '' },
  })

  const onSubmit = async (data: DenyFormValues) => {
    if (!missionId) return
    setIsSubmitting(true)
    try {
      await onConfirm(missionId, data.reason)
      reset()
      onOpenChange(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deny inspection request</DialogTitle>
          <DialogDescription>
            Provide a reason for {missionId ?? 'this mission'}. The client will see
            this message and can edit and resubmit.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            id="deny-reason"
            label="Denial reason"
            error={errors.reason?.message}
          >
            <textarea
              rows={4}
              className="flex w-full rounded-md border border-surface-border bg-surface-base px-3 py-2 text-sm text-content-primary transition-colors placeholder:text-content-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              placeholder="Explain why this request cannot be approved…"
              {...register('reason')}
            />
          </FormField>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? 'Denying…' : 'Deny request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
