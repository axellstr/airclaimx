'use client'

import { useSyncExternalStore } from 'react'

function emptySubscribe() {
  return () => {}
}

/**
 * Returns true once the client has mounted. Use to avoid SSR/client hydration
 * mismatches without blocking on an extra useEffect tick.
 */
export function useStoreReady(): boolean {
  return useSyncExternalStore(emptySubscribe, () => true, () => false)
}
