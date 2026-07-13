'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { subscribeMissionEvents, type MissionStatusEvent } from '@/lib/mock-store'

interface ToastContent {
  title: string
  description: string
  /** Label for a toast action that jumps to the mission's inspection page. */
  actionLabel?: string
}

function clientToastFor(event: MissionStatusEvent): ToastContent | null {
  const { missionId, from, to } = event

  switch (to) {
    case 'approved':
      return {
        title: 'Request approved',
        description: `${missionId} — a drone flight will be scheduled.`,
      }
    case 'flying':
      return {
        title: 'Drone is in the air',
        description: `${missionId} — follow the live flight on the inspection page.`,
        actionLabel: 'Watch live',
      }
    case 'processing':
      return {
        title: 'Photos captured',
        description: `${missionId} — AI analysis is in progress.`,
      }
    case 'review':
      return {
        title: 'Report drafted',
        description: `${missionId} — an operator is reviewing your report.`,
      }
    case 'done':
      return {
        title: 'Your report is ready',
        description: `${missionId} — view the completed inspection report.`,
        actionLabel: 'View report',
      }
    case 'denied':
      return {
        title: 'Request denied',
        description: `${missionId} — see the denial reason to edit and resubmit.`,
      }
    case 'pending':
      return from === 'denied'
        ? {
            title: 'Request resubmitted',
            description: `${missionId} — awaiting operator approval.`,
          }
        : null
    default:
      return null
  }
}

/**
 * Fires client-worded toasts whenever a mission changes status — including
 * changes made by ops in another tab (via the store's storage-event sync).
 */
export function useMissionStatusToasts(): void {
  const router = useRouter()

  useEffect(() => {
    return subscribeMissionEvents((event) => {
      const content = clientToastFor(event)
      if (!content) return

      if (event.to === 'denied') {
        toast.warning(content.title, { description: content.description })
      } else {
        toast.success(content.title, {
          description: content.description,
          action: content.actionLabel
            ? {
                label: content.actionLabel,
                onClick: () => router.push(`/dashboard/${event.missionId}`),
              }
            : undefined,
        })
      }
    })
  }, [router])
}
