'use client'

import { useSyncExternalStore } from 'react'

import { getReportByMissionId, subscribe } from '@/lib/mock-store'
import type { Report } from '@/types/report'

export function useReport(missionId: string) {
  const report = useSyncExternalStore(
    subscribe,
    () => getReportByMissionId(missionId),
    () => null,
  )

  return {
    report: report as Report | null,
    isLoading: false,
  }
}
