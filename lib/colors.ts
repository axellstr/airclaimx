import type { Severity } from '@/types/detection'
import type { MissionStatus } from '@/types/mission'

/**
 * Single source of truth for raw hex values used outside Tailwind
 * (Recharts, Mapbox layers, @react-pdf/renderer). Keep in sync with
 * the token values in tailwind.config.ts.
 */
/** Neutral accent for Mapbox layers, charts, and PDF — visible on dark map tiles. */
export const BRAND_COLORS = {
  brand: '#e5e5e5',
  brandDark: '#a3a3a3',
  brandLight: '#f5f5f5',
} as const

export const STATUS_HEX = {
  pending: '#f6ad55',
  flying: '#63b3ed',
  processing: '#d6bcfa',
  done: '#68d391',
  denied: '#fc8181',
} as const

/** Full mission-status palette for map markers (all 7 lifecycle states). */
export const MISSION_STATUS_HEX: Record<MissionStatus, string> = {
  pending: '#f6ad55',
  approved: '#60a5fa',
  flying: '#63b3ed',
  processing: '#d6bcfa',
  review: '#fb923c',
  done: '#68d391',
  denied: '#fc8181',
}

export const SEVERITY_HEX: Record<Severity, string> = {
  high: '#fc8181',
  medium: '#f6ad55',
  low: '#68d391',
}
