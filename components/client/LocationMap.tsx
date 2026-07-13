'use client'

import { MapPin } from 'lucide-react'
import Map, { Marker } from 'react-map-gl/mapbox-legacy'
import 'mapbox-gl/dist/mapbox-gl.css'

import { BRAND_COLORS } from '@/lib/colors'
import { MAP_STYLE_DARK } from '@/lib/map'
import { cn } from '@/lib/utils'

interface LocationMapProps {
  lat: number
  lng: number
  onLocationChange?: (lat: number, lng: number) => void
  height?: number
  className?: string
}

export function LocationMap({
  lat,
  lng,
  onLocationChange,
  height = 220,
  className,
}: LocationMapProps) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  if (!token) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-md border border-surface-border bg-surface-card p-6 text-center',
          className,
        )}
        style={{ minHeight: height }}
      >
        <MapPin className="h-6 w-6 text-content-muted" aria-hidden />
        <p className="max-w-xs text-xs text-content-muted">
          Set NEXT_PUBLIC_MAPBOX_TOKEN to show the site location map.
        </p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-md border border-surface-border',
        className,
      )}
    >
      <Map
        key={`${lat.toFixed(5)}-${lng.toFixed(5)}`}
        mapboxAccessToken={token}
        initialViewState={{ longitude: lng, latitude: lat, zoom: 16 }}
        style={{ width: '100%', height }}
        mapStyle={MAP_STYLE_DARK}
        scrollZoom={false}
        dragRotate={false}
        pitchWithRotate={false}
        attributionControl={false}
      >
        <Marker
          longitude={lng}
          latitude={lat}
          draggable={Boolean(onLocationChange)}
          anchor="bottom"
          onDragEnd={(event) => {
            onLocationChange?.(event.lngLat.lat, event.lngLat.lng)
          }}
        >
          <MapPin
            className="h-8 w-8 drop-shadow-md"
            style={{ color: BRAND_COLORS.brand, fill: BRAND_COLORS.brand }}
            aria-hidden
          />
        </Marker>
      </Map>
    </div>
  )
}
