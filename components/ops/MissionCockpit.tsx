'use client'

import { useCallback, useRef } from 'react'
import { Battery, Camera, Check, Loader2 } from 'lucide-react'

import { FlightMap } from '@/components/shared/FlightMap'
import { useFlightSimulation } from '@/hooks/useFlightSimulation'
import {
  ANGLES,
  PHASES,
  captureThumbUrl,
  formatEta,
  phaseIndex,
  type SimulationSnapshot,
  type TimingConfig,
} from '@/lib/flight-sim'
import { mockApi } from '@/lib/mock-api'
import { cn } from '@/lib/utils'
import type { Mission } from '@/types/mission'

interface MissionCockpitProps {
  mission: Mission
  onComplete?: () => void
}

function TelemetryPanel({
  snapshot,
  timing,
  missionId,
}: {
  snapshot: SimulationSnapshot
  timing: TimingConfig
  missionId: string
}) {
  const remainingMs = Math.max(0, timing.capturingEnd - snapshot.elapsedMs)
  const currentPhaseIdx = phaseIndex(snapshot.phase)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
          Live telemetry
        </p>
        <div className="flex items-center gap-1.5 text-xs text-brand">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
          LIVE
        </div>
      </div>

      <div
        className="rounded-md border border-surface-border bg-surface-base px-4 py-3"
        aria-label="Estimated time to capture"
      >
        <p className="text-xs uppercase tracking-widest text-content-muted">ETA to capture</p>
        <p className="mt-1 font-mono text-3xl tabular-nums text-brand">
          {formatEta(remainingMs)}
        </p>
      </div>

      <ol className="flex flex-wrap gap-2">
        {PHASES.map((item, index) => {
          const isComplete = index < currentPhaseIdx
          const isCurrent = index === currentPhaseIdx
          return (
            <li
              key={item.id}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                isComplete && 'bg-brand/10 text-brand',
                isCurrent && 'bg-brand/20 text-brand ring-1 ring-brand/40',
                !isComplete && !isCurrent && 'bg-surface-base text-content-muted',
              )}
            >
              {isComplete ? (
                <Check className="h-3 w-3" />
              ) : isCurrent ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <span className="h-3 w-3 rounded-full border border-content-muted" />
              )}
              {item.label}
            </li>
          )
        })}
      </ol>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-md border border-surface-border bg-surface-base p-3">
          <dt className="text-xs text-content-muted">Altitude</dt>
          <dd className="mt-1 font-mono text-lg tabular-nums text-content-primary">
            {Math.round(snapshot.altitude)} m
          </dd>
        </div>
        <div className="rounded-md border border-surface-border bg-surface-base p-3">
          <dt className="text-xs text-content-muted">Ground speed</dt>
          <dd className="mt-1 font-mono text-lg tabular-nums text-content-primary">
            {Math.round(snapshot.groundSpeed)} km/h
          </dd>
        </div>
        <div className="rounded-md border border-surface-border bg-surface-base p-3">
          <dt className="text-xs text-content-muted">Distance</dt>
          <dd className="mt-1 font-mono text-lg tabular-nums text-content-primary">
            {(snapshot.distanceToTargetKm * 1000).toFixed(0)} m
          </dd>
        </div>
        <div className="rounded-md border border-surface-border bg-surface-base p-3">
          <dt className="flex items-center gap-1 text-xs text-content-muted">
            <Battery className="h-3 w-3" />
            Battery
          </dt>
          <dd className="mt-1 font-mono text-lg tabular-nums text-content-primary">
            {Math.round(snapshot.battery)}%
          </dd>
        </div>
      </dl>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-content-muted">
          <Camera className="h-3.5 w-3.5" />
          Captures ({snapshot.captureCount}/5)
        </p>
        <div className="grid grid-cols-5 gap-2">
          {ANGLES.map((angle, index) => {
            const captured = index < snapshot.captureCount
            return (
              <div
                key={angle}
                className={cn(
                  'relative aspect-[4/3] overflow-hidden rounded-md border',
                  captured
                    ? 'border-brand/50 bg-surface-base'
                    : 'border-surface-border bg-surface-base',
                )}
              >
                {captured ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={captureThumbUrl(missionId, angle)}
                    alt={`Capture ${angle}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-content-muted">
                    <Camera className="h-4 w-4 opacity-40" />
                    <span className="text-[10px] font-medium">{angle}</span>
                  </div>
                )}
                {captured && (
                  <span className="absolute bottom-0 left-0 right-0 bg-black/60 py-0.5 text-center text-[9px] font-medium text-white">
                    {angle}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function MissionCockpit({ mission, onComplete }: MissionCockpitProps) {
  const hasUploadedRef = useRef(false)

  // Upload only after the full flight (including return) has played out, so
  // the status flip to processing never unmounts the cockpit mid-animation.
  const uploadCaptures = useCallback(() => {
    if (hasUploadedRef.current) return
    hasUploadedRef.current = true
    void mockApi
      .addMedia(
        mission.id,
        ANGLES.map((angle) => ({
          filename: `capture-${angle}.jpg`,
          mimeType: 'image/jpeg',
          sizeBytes: 1_800_000,
        })),
      )
      .then(() => {
        onComplete?.()
      })
  }, [mission.id, onComplete])

  const { snapshot, timing, base, target } = useFlightSimulation(
    { lat: mission.lat, lng: mission.lng },
    { onComplete: uploadCaptures },
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-content-primary">Mission in progress</p>
        <div className="flex items-center gap-2">
          {snapshot.phase === 'return' && (
            <span className="flex items-center gap-1.5 text-xs text-content-muted">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
              Uploading captures…
            </span>
          )}
          <span
            role="status"
            aria-live="polite"
            className="rounded-full bg-status-flying/15 px-2.5 py-0.5 text-xs font-medium capitalize text-status-flying"
          >
            {snapshot.phase.replace('enroute', 'en route')}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <FlightMap
          snapshot={snapshot}
          base={base}
          target={target}
          className="h-[380px] lg:h-[540px]"
        />
        <TelemetryPanel snapshot={snapshot} timing={timing} missionId={mission.id} />
      </div>
    </div>
  )
}
