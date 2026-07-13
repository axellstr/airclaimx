'use client'

import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import Map, { Marker, NavigationControl } from 'react-map-gl/mapbox-legacy'
import type { MapRef } from 'react-map-gl/mapbox-legacy'
import 'mapbox-gl/dist/mapbox-gl.css'

import { BRAND_COLORS } from '@/lib/colors'
import { CYPRUS_VIEW, MAP_STYLE_DARK, prefersReducedMotion } from '@/lib/map'
import { cn } from '@/lib/utils'

interface SitePickerMapProps {
  lat: number
  lng: number
  hasLocation: boolean
  onLocationChange: (lat: number, lng: number) => void
  caption?: string
  className?: string
}

export function SitePickerMap({
  lat,
  lng,
  hasLocation,
  onLocationChange,
  caption,
  className,
}: SitePickerMapProps) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  const mapRef = useRef<MapRef>(null)
  const [loaded, setLoaded] = useState(false)

  // Follow the pin when an address is picked or the pin is moved.
  useEffect(() => {
    if (!loaded || !hasLocation) return
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom: Math.max(mapRef.current.getZoom(), 16),
      duration: prefersReducedMotion() ? 0 : 800,
    })
  }, [loaded, hasLocation, lat, lng])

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
          Map unavailable
        </p>
        <p className="max-w-xs text-xs text-content-muted">
          Set NEXT_PUBLIC_MAPBOX_TOKEN to pick the inspection site on the map.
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
        initialViewState={
          hasLocation
            ? { longitude: lng, latitude: lat, zoom: 16 }
            : CYPRUS_VIEW
        }
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAP_STYLE_DARK}
        cursor="crosshair"
        dragRotate={false}
        pitchWithRotate={false}
        attributionControl={false}
        onLoad={() => setLoaded(true)}
        onClick={(event) =>
          onLocationChange(event.lngLat.lat, event.lngLat.lng)
        }
      >
        <NavigationControl position="top-right" showCompass={false} />
        {hasLocation && (
          <Marker
            longitude={lng}
            latitude={lat}
            anchor="bottom"
            draggable
            onDragEnd={(event) =>
              onLocationChange(event.lngLat.lat, event.lngLat.lng)
            }
          >
            <MapPin
              className="h-9 w-9 cursor-grab drop-shadow-md active:cursor-grabbing"
              style={{ color: BRAND_COLORS.brand, fill: BRAND_COLORS.brand }}
              aria-hidden
            />
          </Marker>
        )}
      </Map>

      {!hasLocation && (
        <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-3">
          <p className="rounded-full border border-surface-border bg-surface-base/90 px-4 py-1.5 text-center text-xs font-medium text-content-secondary backdrop-blur-sm">
            Search an address or click the map to drop the inspection pin
          </p>
        </div>
      )}

      {hasLocation && caption && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-surface-border bg-surface-base/90 px-3 py-1.5 backdrop-blur-sm">
          <p className="text-xs text-content-secondary" aria-live="polite">
            {caption}
          </p>
        </div>
      )}
    </div>
  )
}
