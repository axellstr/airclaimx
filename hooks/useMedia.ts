'use client'

import { useSyncExternalStore } from 'react'

import { getMediaByMissionId, subscribe } from '@/lib/mock-store'
import type { Media } from '@/types/media'

const EMPTY_MEDIA: Media[] = []

export function useMedia(missionId: string) {
  const media = useSyncExternalStore(
    subscribe,
    () => getMediaByMissionId(missionId),
    () => EMPTY_MEDIA,
  )

  return { media, isLoading: false }
}
