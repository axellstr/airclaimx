'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import Map, { Marker, NavigationControl } from 'react-map-gl/mapbox-legacy'
import type { MapRef } from 'react-map-gl/mapbox-legacy'
import 'mapbox-gl/dist/mapbox-gl.css'

import { MISSION_STATUS_HEX } from '@/lib/colors'
import { STATUS_LABELS } from '@/lib/constants'
import { CYPRUS_VIEW, MAP_STYLE_DARK, prefersReducedMotion } from '@/lib/map'
import { cn } from '@/lib/utils'
import type { Mission, MissionStatus } from '@/types/mission'

interface MissionsMapProps {
  missions: Mission[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  className?: string
  mapStyle?: string
  showLegend?: boolean
}

const DEFAULT_VIEW = CYPRUS_VIEW

export function MissionsMap({
  missions,
  selectedId = null,
  onSelect,
  className,
  mapStyle = MAP_STYLE_DARK,
  showLegend = true,
}: MissionsMapProps) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  const mapRef = useRef<MapRef>(null)
  const [loaded, setLoaded] = useState(false)

  const bounds = useMemo(() => {
    if (!missions.length) return null
    let minLng = Infinity
    let minLat = Infinity
    let maxLng = -Infinity
    let maxLat = -Infinity
    for (const mission of missions) {
      minLng = Math.min(minLng, mission.lng)
      minLat = Math.min(minLat, mission.lat)
      maxLng = Math.max(maxLng, mission.lng)
      maxLat = Math.max(maxLat, mission.lat)
    }
    return [
      [minLng, minLat],
      [maxLng, maxLat],
    ] as [[number, number], [number, number]]
  }, [missions])

  // Fit all missions in view on load / when the set changes (unless focused).
  useEffect(() => {
    if (!loaded || !bounds || selectedId) return
    mapRef.current?.fitBounds(bounds, {
      padding: 72,
      maxZoom: 14,
      duration: prefersReducedMotion() ? 0 : 700,
    })
  }, [loaded, bounds, selectedId])

  // Fly to the selected mission.
  useEffect(() => {
    if (!loaded || !selectedId) return
    const mission = missions.find((item) => item.id === selectedId)
    if (!mission) return
    mapRef.current?.flyTo({
      center: [mission.lng, mission.lat],
      zoom: 15,
      duration: prefersReducedMotion() ? 0 : 900,
    })
  }, [loaded, selectedId, missions])

  const legendStatuses = useMemo(() => {
    const present = new Set<MissionStatus>()
    for (const mission of missions) present.add(mission.status)
    return Array.from(present)
  }, [missions])

  if (!token) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-card border border-surface-border bg-surface-card p-8 text-center',
          className,
        )}
      >
        <MapPin className="h-8 w-8 text-content-muted" aria-hidden />
        <p className="text-sm font-semibold text-content-primary">
          Live map unavailable
        </p>
        <p className="max-w-xs text-xs text-content-muted">
          Set NEXT_PUBLIC_MAPBOX_TOKEN to enable the mission map.
        </p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-card border border-surface-border',
        className,
      )}
    >
      <Map
        ref={mapRef}
        mapboxAccessToken={token}
        initialViewState={DEFAULT_VIEW}
        style={{ width: '100%', height: '100%' }}
        mapStyle={mapStyle}
        dragRotate={false}
        pitchWithRotate={false}
        attributionControl={false}
        onLoad={() => setLoaded(true)}
        onClick={() => onSelect?.(null)}
      >
        <NavigationControl position="top-right" showCompass={false} />
        {missions.map((mission) => {
          const isSelected = mission.id === selectedId
          const color = MISSION_STATUS_HEX[mission.status]
          return (
            <Marker
              key={mission.id}
              longitude={mission.lng}
              latitude={mission.lat}
              anchor="center"
              style={{ zIndex: isSelected ? 2 : 1 }}
            >
              <button
                type="button"
                aria-label={`${mission.id} — ${mission.address} (${STATUS_LABELS[mission.status]})`}
                aria-pressed={isSelected}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelect?.(mission.id)
                }}
                className={cn(
                  'group relative flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                  isSelected ? 'h-6 w-6' : 'h-5 w-5',
                )}
              >
                {mission.urgency === 'urgent' && (
                  <span
                    className="absolute inset-0 rounded-full border-2"
                    style={{ borderColor: color, opacity: 0.5, transform: 'scale(1.6)' }}
                    aria-hidden
                  />
                )}
                <span
                  className={cn(
                    'block rounded-full border-2 shadow-md transition-colors',
                    isSelected
                      ? 'h-5 w-5 border-white'
                      : 'h-3.5 w-3.5 border-white/70 group-hover:border-white',
                  )}
                  style={{ backgroundColor: color }}
                  aria-hidden
                />
              </button>
            </Marker>
          )
        })}
      </Map>

      {showLegend && legendStatuses.length > 0 && (
        <div className="absolute bottom-3 right-3 flex flex-wrap justify-end gap-x-3 gap-y-1 rounded-md border border-surface-border bg-surface-base/85 px-3 py-2 backdrop-blur-sm">
          {legendStatuses.map((status) => (
            <span
              key={status}
              className="flex items-center gap-1.5 text-[10px] font-semibold text-content-secondary"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: MISSION_STATUS_HEX[status] }}
                aria-hidden
              />
              {STATUS_LABELS[status]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
