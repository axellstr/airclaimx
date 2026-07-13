'use client'

import { useMissionStatusToasts } from '@/hooks/useMissionStatusToasts'

/**
 * Invisible client-portal companion: surfaces mission status changes as
 * toasts, so the portal feels live while ops works in another tab.
 */
export function MissionActivityToaster() {
  useMissionStatusToasts()
  return null
}
