'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

import { AddressPicker } from '@/components/client/AddressPicker'
import { SitePickerMap } from '@/components/client/SitePickerMap'
import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ErrorMessage } from '@/components/shared/ErrorMessage'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { useCurrentUser } from '@/lib/auth-mock'
import { INSPECTION_TYPE_LABELS } from '@/lib/constants'
import { isGeocodingAvailable, reverseGeocode } from '@/lib/geocoding'
import { mockApi } from '@/lib/mock-api'
import { useMission } from '@/hooks/useMission'
import type { InspectionType } from '@/types/mission'

const requestSchema = z
  .object({
    address: z.string().min(5, 'Address must be at least 5 characters'),
    lat: z.number(),
    lng: z.number(),
    inspectionType: z.enum(['accident', 'property', 'construction', 'solar']),
    urgency: z.enum(['normal', 'urgent']),
    notes: z.string().max(500, 'Notes must be 500 characters or fewer').optional(),
    claimRef: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!isGeocodingAvailable()) return
    if (data.lat === 0 && data.lng === 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'Select an address from the suggestions to pin the inspection site',
        path: ['address'],
      })
    }
  })

type RequestFormValues = z.infer<typeof requestSchema>

const INSPECTION_TYPES = Object.keys(INSPECTION_TYPE_LABELS) as InspectionType[]

interface RequestFormProps {
  missionId?: string
}

export function RequestForm({ missionId }: RequestFormProps) {
  const router = useRouter()
  const { user } = useCurrentUser()
  const isEditMode = Boolean(missionId)
  const { mission, isLoading } = useMission(missionId ?? '')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isPinAdjusting, setIsPinAdjusting] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RequestFormValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      address: '',
      lat: 0,
      lng: 0,
      inspectionType: 'property',
      urgency: 'normal',
      notes: '',
      claimRef: '',
    },
  })

  useEffect(() => {
    if (!mission) return

    reset({
      address: mission.address,
      lat: mission.lat,
      lng: mission.lng,
      inspectionType: mission.inspectionType,
      urgency: mission.urgency,
      notes: mission.notes ?? '',
      claimRef: mission.claimRef ?? '',
    })
  }, [mission, reset])

  const addressValue = watch('address')
  const latValue = watch('lat')
  const lngValue = watch('lng')
  const hasLocation = latValue !== 0 && lngValue !== 0

  const handlePinMove = async (lat: number, lng: number) => {
    setIsPinAdjusting(true)
    try {
      const address = (await reverseGeocode(lat, lng)) ?? addressValue
      setValue('address', address, { shouldValidate: true })
      setValue('lat', lat, { shouldValidate: true })
      setValue('lng', lng, { shouldValidate: true })
    } finally {
      setIsPinAdjusting(false)
    }
  }

  const onSubmit = async (data: RequestFormValues) => {
    setSubmitError(null)

    try {
      if (isEditMode && missionId) {
        const updated = await mockApi.updateClientMission(missionId, {
          inspectionType: data.inspectionType,
          address: data.address,
          lat: data.lat,
          lng: data.lng,
          urgency: data.urgency,
          claimRef: data.claimRef,
          notes: data.notes,
        })

        toast.success('Request updated', {
          description:
            updated.status === 'pending'
              ? `${updated.id} is pending operator approval.`
              : `${updated.id} has been updated.`,
        })
        router.push(`/dashboard/${updated.id}`)
        return
      }

      const created = await mockApi.createMission({
        clientId: user?.id ?? 'client-1',
        inspectionType: data.inspectionType,
        address: data.address,
        lat: data.lat,
        lng: data.lng,
        urgency: data.urgency,
        claimRef: data.claimRef,
        notes: data.notes,
      })

      toast.success('Inspection request submitted', {
        description: `${created.id} is now pending operator approval.`,
      })
      router.push(`/dashboard/${created.id}`)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not save your request'
      setSubmitError(message)
      toast.error('Request failed', { description: message })
    }
  }

  if (isEditMode && isLoading) {
    return <LoadingSpinner />
  }

  return (
    <div className="flex flex-1 flex-col gap-4 lg:h-[calc(100svh-7rem)] lg:flex-row lg:gap-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-6 rounded-card border border-surface-border bg-surface-card p-5 lg:max-h-full lg:w-[420px] lg:shrink-0 lg:self-start lg:overflow-y-auto"
      >
      <div>
        <h2 className="text-lg font-semibold text-content-primary">
          {isEditMode ? 'Edit inspection request' : 'Submit inspection request'}
        </h2>
        <p className="mt-1 text-sm text-content-secondary">
          {isEditMode
            ? 'Update the site details before the operator reviews your request.'
            : 'Provide the site details and we will schedule a drone inspection.'}
        </p>
      </div>

      {isEditMode && mission?.status === 'denied' && mission.denialReason && (
        <div
          className="flex gap-3 rounded-md border border-red-900 bg-red-950/30 p-4"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div>
            <p className="text-sm font-medium text-red-400">Request denied</p>
            <p className="mt-1 text-sm text-content-secondary">
              {mission.denialReason}
            </p>
            <p className="mt-2 text-xs text-content-muted">
              Update the details below and resubmit for approval.
            </p>
          </div>
        </div>
      )}

      {submitError && <ErrorMessage message={submitError} />}

      <div className="space-y-4">
        <AddressPicker
          id="address"
          value={{
            address: addressValue,
            lat: latValue,
            lng: lngValue,
          }}
          onChange={(location) => {
            setValue('address', location.address, { shouldValidate: true })
            setValue('lat', location.lat, { shouldValidate: true })
            setValue('lng', location.lng, { shouldValidate: true })
          }}
          error={errors.address?.message}
        />

        <FormField
          id="inspectionType"
          label="Inspection type"
          error={errors.inspectionType?.message}
        >
          <Controller
            name="inspectionType"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="inspectionType"
                  className="border-surface-border bg-surface-base text-content-primary"
                >
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="border-surface-border bg-surface-card">
                  {INSPECTION_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {INSPECTION_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField id="urgency" label="Urgency" error={errors.urgency?.message}>
          <Controller
            name="urgency"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="urgency"
                  className="border-surface-border bg-surface-base text-content-primary"
                >
                  <SelectValue placeholder="Select urgency" />
                </SelectTrigger>
                <SelectContent className="border-surface-border bg-surface-card">
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField id="claimRef" label="Claim reference (optional)">
          <Input
            placeholder="CLM-2026-001"
            className="border-surface-border bg-surface-base font-mono text-content-primary"
            {...register('claimRef')}
          />
        </FormField>

        <FormField
          id="notes"
          label="Notes (optional)"
          error={errors.notes?.message}
        >
          <textarea
            rows={3}
            placeholder="Additional context for the operator..."
            className="flex w-full rounded-md border border-surface-border bg-surface-base px-3 py-2 text-sm text-content-primary transition-colors placeholder:text-content-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            {...register('notes')}
          />
        </FormField>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting
            ? isEditMode
              ? 'Saving...'
              : 'Submitting...'
            : isEditMode
              ? 'Save changes'
              : 'Submit Request'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            router.push(isEditMode && missionId ? `/dashboard/${missionId}` : '/dashboard')
          }
        >
          Cancel
        </Button>
      </div>
      </form>

      <SitePickerMap
        lat={latValue}
        lng={lngValue}
        hasLocation={hasLocation}
        onLocationChange={handlePinMove}
        caption={
          isPinAdjusting
            ? 'Updating location…'
            : 'Drag the pin or click the map to fine-tune the site.'
        }
        className="h-[320px] w-full lg:h-full lg:flex-1"
      />
    </div>
  )
}
