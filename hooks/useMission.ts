'use client'

import { useSyncExternalStore } from 'react'

import { getMission, subscribe } from '@/lib/mock-store'
import type { Mission } from '@/types/mission'

export function useMission(id: string) {
  const mission = useSyncExternalStore(
    subscribe,
    () => getMission(id),
    () => null,
  )

  return {
    mission: mission as Mission | null,
    isLoading: false,
  }
}
