import { mockApi } from '@/lib/mock-api'
import { getMission, subscribe } from '@/lib/mock-store'
import type { MissionStatus } from '@/types/mission'

/**
 * Scripted demo scenario: walks one mission through the full lifecycle
 * (pending → approved → flying → processing → review → done) using the same
 * mockApi calls an operator would trigger.
 *
 * Notes:
 * - Runs on window timers, so it must run in a tab that stays visible
 *   (browsers throttle hidden-tab timers). Other tabs update live via the
 *   store's cross-tab storage sync.
 * - The flying → processing transition is normally caused by the mission
 *   cockpit's capture upload. The driver only uploads itself as a fallback
 *   if no cockpit is open — exactly one source performs the upload.
 * - Every step re-validates the mission status; if an operator intervenes
 *   manually, the driver stops cleanly instead of fighting.
 */

export const DEMO_MISSION_ID = 'ACX-0001'

const APPROVE_DELAY_MS = 3_000
const FLY_DELAY_MS = 3_000
const FLIGHT_FALLBACK_MS = 30_000
const REVIEW_DELAY_MS = 4_000
const APPROVE_REPORT_DELAY_MS = 4_000

const FALLBACK_CAPTURES = [
  { filename: 'capture-north.jpg', mimeType: 'image/jpeg', sizeBytes: 2_400_000 },
  { filename: 'capture-east.jpg', mimeType: 'image/jpeg', sizeBytes: 2_150_000 },
  { filename: 'capture-overhead.jpg', mimeType: 'image/jpeg', sizeBytes: 2_600_000 },
]

let running = false
let timeoutIds: number[] = []
let unsubscribeFlightWatch: (() => void) | null = null

const stateListeners = new Set<() => void>()

function notifyStateListeners(): void {
  stateListeners.forEach((listener) => listener())
}

export function isDemoRunning(): boolean {
  return running
}

export function subscribeDemoState(listener: () => void): () => void {
  stateListeners.add(listener)
  return () => {
    stateListeners.delete(listener)
  }
}

function schedule(fn: () => void, ms: number): void {
  const id = window.setTimeout(() => {
    timeoutIds = timeoutIds.filter((pending) => pending !== id)
    fn()
  }, ms)
  timeoutIds.push(id)
}

function clearTimers(): void {
  timeoutIds.forEach((id) => window.clearTimeout(id))
  timeoutIds = []
  unsubscribeFlightWatch?.()
  unsubscribeFlightWatch = null
}

export function stopDemo(): void {
  clearTimers()
  if (!running) return
  running = false
  notifyStateListeners()
}

/** Runs `fn` only if the demo is live and the mission is in `expected` status. */
function guarded(expected: MissionStatus, fn: () => void): void {
  if (!running) return
  const mission = getMission(DEMO_MISSION_ID)
  if (!mission || mission.status !== expected) {
    stopDemo()
    return
  }
  fn()
}

function stepApproveReport(): void {
  guarded('review', () => {
    void mockApi.approveReport(DEMO_MISSION_ID).then(() => stopDemo())
  })
}

function stepSendToReview(): void {
  guarded('processing', () => {
    void mockApi
      .createReportForMission(DEMO_MISSION_ID)
      .then(() => mockApi.updateMissionStatus(DEMO_MISSION_ID, 'review'))
      .then(() => schedule(stepApproveReport, APPROVE_REPORT_DELAY_MS))
  })
}

function watchFlight(): void {
  guarded('flying', () => {
    let settled = false

    const proceed = () => {
      if (settled || !running) return
      settled = true
      unsubscribeFlightWatch?.()
      unsubscribeFlightWatch = null
      schedule(stepSendToReview, REVIEW_DELAY_MS)
    }

    // Preferred path: an open cockpit (or its capture upload) advances the
    // mission to processing — we just wait for it.
    unsubscribeFlightWatch = subscribe(() => {
      const mission = getMission(DEMO_MISSION_ID)
      if (mission?.status === 'processing') proceed()
      else if (!mission || (mission.status !== 'flying' && !settled)) stopDemo()
    })

    // Fallback: nobody has the cockpit open — upload captures ourselves.
    schedule(() => {
      if (settled) return
      guarded('flying', () => {
        void mockApi.addMedia(DEMO_MISSION_ID, FALLBACK_CAPTURES).then(proceed)
      })
    }, FLIGHT_FALLBACK_MS)
  })
}

function stepFly(): void {
  guarded('approved', () => {
    void mockApi
      .updateMissionStatus(DEMO_MISSION_ID, 'flying')
      .then(() => watchFlight())
  })
}

function stepApprove(): void {
  guarded('pending', () => {
    void mockApi
      .updateMissionStatus(DEMO_MISSION_ID, 'approved')
      .then(() => schedule(stepFly, FLY_DELAY_MS))
  })
}

export function startDemo(): boolean {
  if (running || typeof window === 'undefined') return false

  const mission = getMission(DEMO_MISSION_ID)
  if (!mission) return false

  running = true
  notifyStateListeners()

  const begin = () => schedule(stepApprove, APPROVE_DELAY_MS)

  if (mission.status === 'pending') {
    begin()
  } else {
    // Rewind the target mission so the scenario always starts from the top.
    void mockApi.updateMissionStatus(DEMO_MISSION_ID, 'pending').then(begin)
  }

  return true
}
