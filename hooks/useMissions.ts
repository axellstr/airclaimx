'use client'

import { useSyncExternalStore } from 'react'

import { getMissions, subscribe } from '@/lib/mock-store'
import type { Mission } from '@/types/mission'

const EMPTY_MISSIONS: Mission[] = []

export function useMissions() {
  const missions = useSyncExternalStore(
    subscribe,
    getMissions,
    () => EMPTY_MISSIONS,
  )

  return { missions, isLoading: false }
}
