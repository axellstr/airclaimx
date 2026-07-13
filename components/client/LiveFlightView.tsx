'use client'

import { Camera } from 'lucide-react'

import { FlightMap } from '@/components/shared/FlightMap'
import { useFlightSimulation } from '@/hooks/useFlightSimulation'
import { formatEta, phaseLabel } from '@/lib/flight-sim'
import type { Mission } from '@/types/mission'

interface LiveFlightViewProps {
  mission: Mission
}

/**
 * Read-only live flight view for the client portal. Renders the same flight
 * visuals as the ops cockpit but never writes to the store — when the local
 * simulation reaches the capture window it keeps orbiting until the real
 * status change arrives from ops.
 */
export function LiveFlightView({ mission }: LiveFlightViewProps) {
  const { snapshot, timing, base, target } = useFlightSimulation(
    { lat: mission.lat, lng: mission.lng },
    { loop: true },
  )

  const remainingMs = Math.max(0, timing.capturingEnd - snapshot.elapsedMs)

  return (
    <div className="space-y-3 rounded-card border border-surface-border bg-surface-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-content-muted">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
          Live flight
        </div>
        <span
          role="status"
          aria-live="polite"
          className="rounded-full bg-status-flying/15 px-2.5 py-0.5 text-xs font-medium text-status-flying"
        >
          {phaseLabel(snapshot.phase)}
        </span>
      </div>

      <FlightMap
        snapshot={snapshot}
        base={base}
        target={target}
        className="h-[340px] md:h-[440px]"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div aria-label="Estimated time to capture">
          <span className="text-xs uppercase tracking-widest text-content-muted">
            ETA to capture{' '}
          </span>
          <span className="font-mono tabular-nums text-brand">
            {formatEta(remainingMs)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-content-secondary">
          <Camera className="h-3.5 w-3.5" aria-hidden />
          <span className="font-mono tabular-nums">{snapshot.captureCount}/5</span>
          <span className="text-xs text-content-muted">captures</span>
        </div>
      </div>
    </div>
  )
}
