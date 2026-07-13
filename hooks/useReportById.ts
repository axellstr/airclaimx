'use client'

import { useSyncExternalStore } from 'react'

import { getReport, subscribe } from '@/lib/mock-store'
import type { Report } from '@/types/report'

export function useReportById(id: string) {
  const report = useSyncExternalStore(
    subscribe,
    () => getReport(id),
    () => null,
  )

  return {
    report: report as Report | null,
    isLoading: false,
  }
}
