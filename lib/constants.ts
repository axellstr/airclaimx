import type { Severity } from '@/types/detection'
import type { InspectionType, MissionStatus } from '@/types/mission'

export const STATUS_COLORS: Record<MissionStatus, string> = {
  pending: 'bg-amber-900/40 text-amber-400',
  approved: 'bg-blue-900/40 text-blue-400',
  flying: 'bg-sky-900/40 text-sky-400',
  processing: 'bg-purple-900/40 text-purple-400',
  review: 'bg-orange-900/40 text-orange-400',
  done: 'bg-green-900/40 text-green-400',
  denied: 'bg-red-900/40 text-red-400',
}

export const STATUS_BADGE_VARIANTS: Record<MissionStatus, string> = {
  pending: 'bg-amber-950 text-amber-400 border-amber-900',
  approved: 'bg-blue-950 text-blue-400 border-blue-900',
  flying: 'bg-sky-950 text-sky-400 border-sky-900',
  processing: 'bg-purple-950 text-purple-400 border-purple-900',
  review: 'bg-orange-950 text-orange-400 border-orange-900',
  done: 'bg-green-950 text-green-400 border-green-900',
  denied: 'bg-red-950 text-red-400 border-red-900',
}

export const SEVERITY_COLORS: Record<Severity, string> = {
  high: 'bg-red-950 text-red-400 border-red-900',
  medium: 'bg-amber-950 text-amber-400 border-amber-900',
  low: 'bg-green-950 text-green-400 border-green-900',
}

export const INSPECTION_TYPE_LABELS: Record<InspectionType, string> = {
  accident: 'Accident',
  property: 'Property',
  construction: 'Construction',
  solar: 'Solar Panels',
}

export const STATUS_LABELS: Record<MissionStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  flying: 'In Flight',
  processing: 'Processing',
  review: 'In Review',
  done: 'Done',
  denied: 'Denied',
}

export const MAX_UPLOAD_SIZE_BYTES = 20 * 1024 * 1024

export const ACCEPTED_PHOTO_TYPES = [
  'image/jpeg',
  'image/png',
  'image/tiff',
] as const
