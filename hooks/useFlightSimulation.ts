'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import {
  NORMAL_TIMING,
  REDUCED_TIMING,
  computeSnapshot,
  flightBaseFor,
  type LatLng,
  type SimulationSnapshot,
  type TimingConfig,
} from '@/lib/flight-sim'
import { prefersReducedMotion } from '@/lib/map'

interface UseFlightSimulationOptions {
  /**
   * Read-only views: instead of landing, keep orbiting the site once the
   * capture window is reached. ETA clamps to 0:00 and captures hold at 5/5.
   */
  loop?: boolean
  /** Fired once when the flight completes (at totalMs). Never fired in loop mode. */
  onComplete?: () => void
}

interface UseFlightSimulationResult {
  snapshot: SimulationSnapshot
  timing: TimingConfig
  base: LatLng
  target: LatLng
}

/** Drives the drone flight simulation with a requestAnimationFrame loop. */
export function useFlightSimulation(
  site: LatLng,
  { loop = false, onComplete }: UseFlightSimulationOptions = {},
): UseFlightSimulationResult {
  const { lat, lng } = site

  const [timing] = useState<TimingConfig>(() =>
    prefersReducedMotion() ? REDUCED_TIMING : NORMAL_TIMING,
  )

  const target = useMemo(() => ({ lat, lng }), [lat, lng])
  const base = useMemo(() => flightBaseFor(target), [target])

  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  })

  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    computeSnapshot(0, timing, base, target),
  )

  useEffect(() => {
    let mounted = true
    let rafId: number | null = null
    const startTime = performance.now()

    const tick = (now: number) => {
      if (!mounted) return
      const elapsedMs = now - startTime

      if (loop && elapsedMs >= timing.capturingEnd) {
        // Loop the capture orbit so a read-only view never looks stalled.
        const span = timing.capturingEnd - timing.arrivingEnd
        const looped = timing.arrivingEnd + ((elapsedMs - timing.arrivingEnd) % span)
        const orbiting = computeSnapshot(looped, timing, base, target)
        setSnapshot({
          ...orbiting,
          elapsedMs: timing.capturingEnd,
          captureCount: 5,
        })
        rafId = requestAnimationFrame(tick)
        return
      }

      setSnapshot(
        computeSnapshot(Math.min(elapsedMs, timing.totalMs), timing, base, target),
      )

      if (elapsedMs >= timing.totalMs) {
        onCompleteRef.current?.()
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      mounted = false
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [base, loop, target, timing])

  return { snapshot, timing, base, target }
}
