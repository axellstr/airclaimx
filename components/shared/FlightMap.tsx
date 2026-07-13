'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LocateFixed, MapPin, Plane, Radio } from 'lucide-react'
import Map, { Layer, Marker, NavigationControl, Source } from 'react-map-gl/mapbox-legacy'
import type { MapRef, ViewStateChangeEvent } from 'react-map-gl/mapbox-legacy'
import 'mapbox-gl/dist/mapbox-gl.css'

import { BRAND_COLORS } from '@/lib/colors'
import {
  clamp,
  computeCameraTarget,
  shortestAngleDelta,
  type CameraTarget,
  type LatLng,
  type SimulationSnapshot,
} from '@/lib/flight-sim'
import { FLIGHT_FOG, MAP_STYLE_DARK, prefersReducedMotion } from '@/lib/map'
import { cn } from '@/lib/utils'

interface FlightMapProps {
  snapshot: SimulationSnapshot
  base: LatLng
  target: LatLng
  className?: string
}

/** No-token fallback: stylized radar view of the flight. */
function RadarFallback({ snapshot, base, target, className }: FlightMapProps) {
  const latSpan = target.lat - base.lat || 0.0001
  const lngSpan = target.lng - base.lng || 0.0001
  const routeProgress = clamp(
    ((snapshot.droneLat - base.lat) / latSpan + (snapshot.droneLng - base.lng) / lngSpan) / 2,
    0,
    1,
  )

  const droneX = 18 + routeProgress * 60
  const droneY = 18 + (1 - routeProgress) * 60

  return (
    <div
      className={cn(
        'relative flex h-[280px] items-center justify-center overflow-hidden rounded-md border border-surface-border bg-surface-base md:h-[360px]',
        className,
      )}
    >
      <div className="absolute inset-0 opacity-30">
        {[1, 2, 3].map((ring) => (
          <div
            key={ring}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/40"
            style={{ width: `${ring * 28}%`, height: `${ring * 28}%` }}
          />
        ))}
      </div>
      <div
        className="absolute h-2 w-2 rounded-full bg-content-muted"
        style={{ left: '18%', top: '18%' }}
        title="Base"
      />
      <div
        className="absolute h-3 w-3 rounded-full bg-brand"
        style={{ left: '78%', top: '78%' }}
        title="Target"
      />
      <div
        className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand/20"
        style={{ left: `${droneX}%`, top: `${droneY}%` }}
      >
        <Plane
          className="h-3.5 w-3.5 text-brand"
          style={{ transform: `rotate(${snapshot.droneBearing}deg)` }}
        />
      </div>
      <div className="absolute bottom-3 left-3 rounded-md bg-surface-card/90 px-2 py-1 text-xs text-content-muted">
        Radar view — {base.lat.toFixed(4)}, {target.lat.toFixed(4)}
      </div>
      <Radio className="absolute right-3 top-3 h-4 w-4 animate-pulse text-brand" />
    </div>
  )
}

/**
 * Live flight visualization shared by the ops cockpit and client portal.
 * Fully interactive 3D map (scroll zoom, right-click-drag rotate, pitch)
 * with a damped chase camera that follows the drone: pitched pursuit while
 * en route, a slow orbit around the site during capture, and an overview
 * glide on return. Any user gesture disengages the follow camera; a
 * "Follow drone" chip resumes it. Falls back to a radar view without a
 * Mapbox token, and to a static fitted view under reduced motion.
 */
export function FlightMap(props: FlightMapProps) {
  const { snapshot, base, target, className } = props
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  const mapRef = useRef<MapRef>(null)

  const [reducedMotion] = useState(() => prefersReducedMotion())
  const [cameraMode, setCameraMode] = useState<'follow' | 'free'>('follow')
  const [mapLoaded, setMapLoaded] = useState(false)
  const [labelLayerId, setLabelLayerId] = useState<string | undefined>(undefined)
  const [showHint, setShowHint] = useState(true)
  const [captureFlash, setCaptureFlash] = useState(false)

  const dampedCam = useRef<CameraTarget | null>(null)
  const lastFrameTime = useRef<number | null>(null)
  const prevCaptureCount = useRef(snapshot.captureCount)

  // One-time rotate hint fades out on its own (or on first gesture).
  useEffect(() => {
    const id = setTimeout(() => setShowHint(false), 6000)
    return () => clearTimeout(id)
  }, [])

  // Brief flash on the drone marker each time a capture is taken.
  useEffect(() => {
    const increased = snapshot.captureCount > prevCaptureCount.current
    prevCaptureCount.current = snapshot.captureCount
    if (!increased || reducedMotion) return
    setCaptureFlash(true)
    const id = setTimeout(() => setCaptureFlash(false), 450)
    return () => clearTimeout(id)
  }, [snapshot.captureCount, reducedMotion])

  // Chase camera: damp toward the ideal pose each simulation frame.
  useEffect(() => {
    if (reducedMotion || cameraMode !== 'follow' || !mapLoaded) return
    const map = mapRef.current?.getMap()
    if (!map) return

    const now = performance.now()
    const dt = lastFrameTime.current === null ? 16 : now - lastFrameTime.current
    lastFrameTime.current = now

    if (!dampedCam.current) {
      const center = map.getCenter()
      dampedCam.current = {
        lng: center.lng,
        lat: center.lat,
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        zoom: map.getZoom(),
      }
    }

    const goal = computeCameraTarget(snapshot, base, target)
    const cam = dampedCam.current
    // Frame-rate-independent exponential damping.
    const posAlpha = 1 - Math.exp(-dt / 350)
    const angAlpha = 1 - Math.exp(-dt / 600)

    cam.lng += (goal.lng - cam.lng) * posAlpha
    cam.lat += (goal.lat - cam.lat) * posAlpha
    cam.zoom += (goal.zoom - cam.zoom) * posAlpha
    cam.bearing += shortestAngleDelta(cam.bearing, goal.bearing) * angAlpha
    cam.pitch += (goal.pitch - cam.pitch) * angAlpha

    map.jumpTo({
      center: [cam.lng, cam.lat],
      bearing: cam.bearing,
      pitch: cam.pitch,
      zoom: cam.zoom,
    })
  }, [snapshot, base, target, cameraMode, mapLoaded, reducedMotion])

  // User gestures carry an originalEvent; programmatic jumpTo does not.
  const handleUserGesture = useCallback((event: ViewStateChangeEvent) => {
    if (!event.originalEvent) return
    setCameraMode('free')
    setShowHint(false)
  }, [])

  const resumeFollow = useCallback(() => {
    const map = mapRef.current?.getMap()
    if (map) {
      const center = map.getCenter()
      // Re-seed from wherever the user left the camera so damping glides back.
      dampedCam.current = {
        lng: center.lng,
        lat: center.lat,
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        zoom: map.getZoom(),
      }
    }
    lastFrameTime.current = null
    setCameraMode('follow')
  }, [])

  const handleLoad = useCallback(() => {
    const map = mapRef.current?.getMap()
    if (map) {
      // Slot building extrusions below the style's labels.
      const symbolLayer = map.getStyle()?.layers?.find((layer) => layer.type === 'symbol')
      setLabelLayerId(symbolLayer?.id)
    }
    if (reducedMotion) {
      mapRef.current?.fitBounds(
        [
          [Math.min(base.lng, target.lng), Math.min(base.lat, target.lat)],
          [Math.max(base.lng, target.lng), Math.max(base.lat, target.lat)],
        ],
        { padding: 64, duration: 0 },
      )
    }
    setMapLoaded(true)
  }, [base.lat, base.lng, reducedMotion, target.lat, target.lng])

  const inTransit = snapshot.phase === 'takeoff' || snapshot.phase === 'enroute'

  const flightPath = useMemo(() => {
    const dronePos: [number, number] = [snapshot.droneLng, snapshot.droneLat]
    const targetPos: [number, number] = [target.lng, target.lat]
    return {
      type: 'FeatureCollection' as const,
      features: [
        {
          type: 'Feature' as const,
          properties: { kind: 'traveled' },
          geometry: {
            type: 'LineString' as const,
            coordinates: [[base.lng, base.lat], inTransit ? dronePos : targetPos],
          },
        },
        {
          type: 'Feature' as const,
          properties: { kind: 'remaining' },
          geometry: {
            type: 'LineString' as const,
            // Zero-length once arrived: valid GeoJSON, renders nothing.
            coordinates: inTransit ? [dronePos, targetPos] : [targetPos, targetPos],
          },
        },
      ],
    }
  }, [base.lat, base.lng, inTransit, snapshot.droneLat, snapshot.droneLng, target.lat, target.lng])

  const initialBearing = useMemo(
    () => Math.atan2(target.lng - base.lng, target.lat - base.lat) * (180 / Math.PI),
    [base.lat, base.lng, target.lat, target.lng],
  )

  if (!mapboxToken) {
    return <RadarFallback {...props} />
  }

  const heading = Math.round(((snapshot.droneBearing % 360) + 360) % 360)

  return (
    <div
      className={cn(
        'relative h-[360px] overflow-hidden rounded-md border border-surface-border',
        className,
      )}
    >
      <Map
        ref={mapRef}
        mapboxAccessToken={mapboxToken}
        initialViewState={
          reducedMotion
            ? {
                longitude: (base.lng + target.lng) / 2,
                latitude: (base.lat + target.lat) / 2,
                zoom: 13,
              }
            : {
                longitude: base.lng,
                latitude: base.lat,
                zoom: 14,
                pitch: 45,
                bearing: initialBearing,
              }
        }
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAP_STYLE_DARK}
        maxPitch={70}
        fog={FLIGHT_FOG}
        attributionControl={false}
        onLoad={handleLoad}
        onMoveStart={handleUserGesture}
        onDragStart={handleUserGesture}
        onRotateStart={handleUserGesture}
        onPitchStart={handleUserGesture}
        onZoomStart={handleUserGesture}
      >
        <NavigationControl position="top-right" showZoom={false} visualizePitch />

        {labelLayerId && (
          <Layer
            id="buildings-3d"
            type="fill-extrusion"
            source="composite"
            source-layer="building"
            beforeId={labelLayerId}
            minzoom={14}
            filter={['==', ['get', 'extrude'], 'true']}
            paint={{
              'fill-extrusion-color': '#1b232c',
              'fill-extrusion-height': [
                'interpolate',
                ['linear'],
                ['zoom'],
                14,
                0,
                15.5,
                ['get', 'height'],
              ],
              'fill-extrusion-base': [
                'interpolate',
                ['linear'],
                ['zoom'],
                14,
                0,
                15.5,
                ['get', 'min_height'],
              ],
              'fill-extrusion-opacity': 0.8,
            }}
          />
        )}

        <Source id="flight-path" type="geojson" data={flightPath}>
          <Layer
            id="flight-path-glow"
            type="line"
            filter={['==', ['get', 'kind'], 'traveled']}
            paint={{
              'line-color': BRAND_COLORS.brand,
              'line-width': 8,
              'line-blur': 6,
              'line-opacity': 0.35,
            }}
          />
          <Layer
            id="flight-path-traveled"
            type="line"
            filter={['==', ['get', 'kind'], 'traveled']}
            paint={{
              'line-color': BRAND_COLORS.brand,
              'line-width': 3,
            }}
          />
          <Layer
            id="flight-path-remaining"
            type="line"
            filter={['==', ['get', 'kind'], 'remaining']}
            paint={{
              'line-color': '#a0aec0',
              'line-width': 2,
              'line-dasharray': [2, 2],
              'line-opacity': 0.6,
            }}
          />
        </Source>

        <Marker longitude={base.lng} latitude={base.lat} anchor="center">
          <div className="h-3 w-3 rounded-full border-2 border-white bg-content-muted shadow-md" />
        </Marker>

        <Marker longitude={target.lng} latitude={target.lat} anchor="bottom">
          <MapPin
            className="h-8 w-8 drop-shadow-md"
            style={{ color: BRAND_COLORS.brand, fill: BRAND_COLORS.brand }}
            aria-hidden
          />
        </Marker>

        <Marker
          longitude={snapshot.droneLng}
          latitude={snapshot.droneLat}
          anchor="center"
          rotation={snapshot.droneBearing}
          rotationAlignment="map"
          pitchAlignment="map"
        >
          <div className="relative flex h-9 w-9 items-center justify-center">
            {snapshot.phase === 'capturing' && !reducedMotion && (
              <span
                className="absolute inset-0 animate-ping rounded-full bg-brand/40"
                aria-hidden
              />
            )}
            {captureFlash && (
              <span
                className="absolute -inset-2 animate-ping rounded-full border-2 border-brand-light"
                aria-hidden
              />
            )}
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/20 ring-2 ring-brand">
              <Plane className="h-4 w-4 fill-brand text-brand" />
            </div>
          </div>
        </Marker>
      </Map>

      <div className="pointer-events-none absolute left-3 top-3 rounded-md bg-surface-card/80 px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-content-secondary backdrop-blur">
        ALT {Math.round(snapshot.altitude)}M · SPD {Math.round(snapshot.groundSpeed)} · HDG{' '}
        {String(heading).padStart(3, '0')}°
      </div>

      {cameraMode === 'free' && !reducedMotion && (
        <button
          type="button"
          onClick={resumeFollow}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-surface-card/80 px-3 py-1.5 text-xs font-medium text-brand ring-1 ring-brand/40 backdrop-blur transition-colors hover:bg-brand/15"
        >
          <LocateFixed className="h-3.5 w-3.5" aria-hidden />
          Follow drone
        </button>
      )}

      {showHint && !reducedMotion && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-surface-card/80 px-3 py-1 text-[11px] text-content-muted backdrop-blur">
          Right-click + drag to rotate
        </div>
      )}
    </div>
  )
}
