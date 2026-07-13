/**
 * Pure drone-flight simulation logic, shared by the ops MissionCockpit and
 * the client LiveFlightView. No React, no side effects — callers drive it
 * with an elapsed time and render the returned snapshot.
 */

export const ANGLES = ['N', 'NE', 'E', 'SE', 'S'] as const

export const PHASES = [
  { id: 'takeoff', label: 'Takeoff' },
  { id: 'enroute', label: 'En route' },
  { id: 'arriving', label: 'Arriving' },
  { id: 'capturing', label: 'Capturing' },
  { id: 'return', label: 'Return' },
] as const

export type PhaseId = (typeof PHASES)[number]['id']

export interface TimingConfig {
  totalMs: number
  takeoffEnd: number
  enrouteEnd: number
  arrivingEnd: number
  capturingEnd: number
  captureInterval: number
}

export const NORMAL_TIMING: TimingConfig = {
  totalMs: 20000,
  takeoffEnd: 2000,
  enrouteEnd: 12000,
  arrivingEnd: 13000,
  capturingEnd: 18000,
  captureInterval: 1000,
}

export const REDUCED_TIMING: TimingConfig = {
  totalMs: 3000,
  takeoffEnd: 400,
  enrouteEnd: 2000,
  arrivingEnd: 2200,
  capturingEnd: 2800,
  captureInterval: 120,
}

export interface LatLng {
  lat: number
  lng: number
}

export interface SimulationSnapshot {
  phase: PhaseId
  elapsedMs: number
  droneLat: number
  droneLng: number
  droneBearing: number
  altitude: number
  groundSpeed: number
  distanceToTargetKm: number
  battery: number
  captureCount: number
}

/** The drone launches from a fixed offset northwest-ish of the site. */
export function flightBaseFor(target: LatLng): LatLng {
  return { lat: target.lat + 0.012, lng: target.lng - 0.012 }
}

export function captureThumbUrl(missionId: string, angle: string): string {
  return `https://picsum.photos/seed/${missionId}-${angle}/200/150`
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function getPhase(elapsedMs: number, timing: TimingConfig): PhaseId {
  if (elapsedMs < timing.takeoffEnd) return 'takeoff'
  if (elapsedMs < timing.enrouteEnd) return 'enroute'
  if (elapsedMs < timing.arrivingEnd) return 'arriving'
  if (elapsedMs < timing.capturingEnd) return 'capturing'
  return 'return'
}

function orbitOffset(angleDeg: number, radiusDeg: number): LatLng {
  const rad = (angleDeg * Math.PI) / 180
  return {
    lat: Math.cos(rad) * radiusDeg,
    lng: Math.sin(rad) * radiusDeg,
  }
}

export function computeSnapshot(
  elapsedMs: number,
  timing: TimingConfig,
  base: LatLng,
  target: LatLng,
): SimulationSnapshot {
  const phase = getPhase(elapsedMs, timing)
  const orbitRadius = 0.00045

  let droneLat = base.lat
  let droneLng = base.lng
  let droneBearing = 0

  if (phase === 'takeoff') {
    droneLat = base.lat
    droneLng = base.lng
    droneBearing = Math.atan2(target.lng - base.lng, target.lat - base.lat) * (180 / Math.PI)
  } else if (phase === 'enroute') {
    const t = clamp(
      (elapsedMs - timing.takeoffEnd) / (timing.enrouteEnd - timing.takeoffEnd),
      0,
      1,
    )
    droneLat = lerp(base.lat, target.lat, t)
    droneLng = lerp(base.lng, target.lng, t)
    droneBearing = Math.atan2(target.lng - base.lng, target.lat - base.lat) * (180 / Math.PI)
  } else if (phase === 'arriving') {
    droneLat = target.lat
    droneLng = target.lng
    droneBearing = 0
  } else if (phase === 'capturing') {
    const captureIndex = Math.min(
      4,
      Math.floor((elapsedMs - timing.arrivingEnd) / timing.captureInterval),
    )
    const angleDeg = captureIndex * 45
    const offset = orbitOffset(angleDeg, orbitRadius)
    droneLat = target.lat + offset.lat
    droneLng = target.lng + offset.lng
    droneBearing = angleDeg + 90
  } else {
    droneLat = target.lat
    droneLng = target.lng
    droneBearing = 180
  }

  const altitude =
    phase === 'takeoff'
      ? lerp(0, 120, elapsedMs / timing.takeoffEnd)
      : phase === 'return'
        ? lerp(120, 0, clamp((elapsedMs - timing.capturingEnd) / 2000, 0, 1))
        : 120

  const distanceToTargetKm = haversineKm(droneLat, droneLng, target.lat, target.lng)

  const enrouteProgress =
    phase === 'enroute'
      ? clamp(
          (elapsedMs - timing.takeoffEnd) / (timing.enrouteEnd - timing.takeoffEnd),
          0,
          1,
        )
      : phase === 'takeoff'
        ? 0
        : 1

  const groundSpeed =
    phase === 'takeoff'
      ? lerp(0, 42, elapsedMs / timing.takeoffEnd)
      : phase === 'enroute'
        ? 42 + enrouteProgress * 8
        : phase === 'capturing'
          ? 12
          : phase === 'return'
            ? lerp(42, 0, clamp((elapsedMs - timing.capturingEnd) / 2000, 0, 1))
            : 8

  const battery = lerp(100, 78, clamp(elapsedMs / timing.totalMs, 0, 1))

  const captureCount =
    phase === 'capturing' || phase === 'return'
      ? Math.min(
          5,
          Math.floor((elapsedMs - timing.arrivingEnd) / timing.captureInterval) + 1,
        )
      : 0

  return {
    phase,
    elapsedMs,
    droneLat,
    droneLng,
    droneBearing,
    altitude,
    groundSpeed,
    distanceToTargetKm,
    battery,
    captureCount: phase === 'return' ? 5 : captureCount,
  }
}

export interface CameraTarget {
  lng: number
  lat: number
  bearing: number
  pitch: number
  zoom: number
}

/** Signed shortest rotation from one bearing to another, in (-180, 180]. */
export function shortestAngleDelta(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180
}

/**
 * Ideal chase-camera pose for a snapshot. Callers damp toward this target
 * per frame, which turns the capture phase's 45° orbit steps into a slow
 * continuous sweep. Bearing during capture is derived from the drone's
 * position (not elapsed time) so looping read-only views keep orbiting.
 */
export function computeCameraTarget(
  snapshot: SimulationSnapshot,
  base: LatLng,
  target: LatLng,
): CameraTarget {
  switch (snapshot.phase) {
    case 'takeoff':
      return {
        lng: base.lng,
        lat: base.lat,
        bearing: snapshot.droneBearing,
        pitch: 50,
        zoom: 15.5,
      }
    case 'enroute':
      return {
        lng: snapshot.droneLng,
        lat: snapshot.droneLat,
        bearing: snapshot.droneBearing,
        pitch: 57,
        zoom: 15.2,
      }
    case 'arriving':
    case 'capturing': {
      const bearing =
        Math.atan2(snapshot.droneLng - target.lng, snapshot.droneLat - target.lat) *
          (180 / Math.PI) +
        30
      return { lng: target.lng, lat: target.lat, bearing, pitch: 60, zoom: 16.3 }
    }
    default:
      return {
        lng: (base.lng + target.lng) / 2,
        lat: (base.lat + target.lat) / 2,
        bearing: 0,
        pitch: 42,
        zoom: 13.2,
      }
  }
}

export function formatEta(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000))
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return `${min}:${String(sec).padStart(2, '0')}`
}

export function phaseIndex(phase: PhaseId): number {
  return PHASES.findIndex((item) => item.id === phase)
}

export function phaseLabel(phase: PhaseId): string {
  return PHASES.find((item) => item.id === phase)?.label ?? phase
}
