import type { MissionStatus } from '@/types/mission'

const CLIENT_EDITABLE_STATUSES = new Set<MissionStatus>(['pending', 'denied'])

export function canClientEditMission(status: MissionStatus): boolean {
  return CLIENT_EDITABLE_STATUSES.has(status)
}
