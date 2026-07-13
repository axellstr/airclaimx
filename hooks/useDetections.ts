'use client'

import { useSyncExternalStore } from 'react'

import { getDetectionsByMediaId, subscribe } from '@/lib/mock-store'
import type { Detection } from '@/types/detection'

const EMPTY_DETECTIONS: Detection[] = []

export function useDetections(mediaId: string) {
  const detections = useSyncExternalStore(
    subscribe,
    () => getDetectionsByMediaId(mediaId),
    () => EMPTY_DETECTIONS,
  )

  return { detections, isLoading: false }
}
