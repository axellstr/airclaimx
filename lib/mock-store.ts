import {
  MOCK_DETECTIONS,
  MOCK_MEDIA,
  MOCK_MISSIONS,
  MOCK_REPORTS,
} from '@/lib/mock-data'
import type { Detection, Severity } from '@/types/detection'
import type { Media } from '@/types/media'
import type {
  InspectionType,
  Mission,
  MissionStatus,
  Urgency,
} from '@/types/mission'
import type { Report } from '@/types/report'

export interface CreateMissionInput {
  clientId: string
  inspectionType: InspectionType
  address: string
  lat: number
  lng: number
  urgency: Urgency
  claimRef?: string
  notes?: string
}

export interface UpdateMissionInput {
  inspectionType?: InspectionType
  address?: string
  lat?: number
  lng?: number
  urgency?: Urgency
  claimRef?: string
  notes?: string
}

export interface AddMediaInput {
  filename: string
  mimeType: string
  sizeBytes: number
}

const MOCK_DETECTION_LABELS: { label: string; severity: Severity }[] = [
  { label: 'Roof damage', severity: 'high' },
  { label: 'Water staining', severity: 'medium' },
  { label: 'Surface crack', severity: 'low' },
  { label: 'Structural anomaly', severity: 'high' },
  { label: 'Debris accumulation', severity: 'low' },
]

interface StoreState {
  missions: Mission[]
  reports: Report[]
  media: Media[]
  detections: Detection[]
}

interface PersistedStore {
  version: number
  missions: Mission[]
  reports: Report[]
  media: Media[]
  detections: Detection[]
}

const STORAGE_KEY = 'airclaim-mock-store'
// v4: seed data relocated to Cyprus (operations region)
const STORAGE_VERSION = 4

type Listener = () => void

export interface MissionStatusEvent {
  missionId: string
  from: MissionStatus
  to: MissionStatus
}

type MissionEventListener = (event: MissionStatusEvent) => void

const listeners = new Set<Listener>()
const missionEventListeners = new Set<MissionEventListener>()
let saveScheduled = false
let initialized = false

const querySnapshots = new Map<string, Mission[] | Media[] | Detection[]>()

let state: StoreState = {
  missions: [],
  reports: [],
  media: [],
  detections: [],
}

function clearQuerySnapshots(): void {
  querySnapshots.clear()
}

function createSeedState(): StoreState {
  return {
    missions: [...MOCK_MISSIONS],
    reports: [...MOCK_REPORTS],
    media: [...MOCK_MEDIA],
    detections: [...MOCK_DETECTIONS],
  }
}

export function resetStore(): void {
  state = createSeedState()
  clearQuerySnapshots()
  saveToStorage()
  notify()
}

function notify(): void {
  listeners.forEach((listener) => listener())
}

// Bulk transitions (e.g. a cross-tab demo reset) are not individual status
// updates — suppress them so subscribers don't get a toast storm.
const MAX_EMITTED_EVENTS = 3

function emitStatusEvents(previous: Mission[], next: Mission[]): void {
  if (missionEventListeners.size === 0) return

  const previousById = new Map(previous.map((mission) => [mission.id, mission]))
  const events: MissionStatusEvent[] = []

  for (const mission of next) {
    const before = previousById.get(mission.id)
    if (before && before.status !== mission.status) {
      events.push({
        missionId: mission.id,
        from: before.status,
        to: mission.status,
      })
    }
  }

  if (events.length === 0 || events.length > MAX_EMITTED_EVENTS) return

  for (const event of events) {
    missionEventListeners.forEach((listener) => listener(event))
  }
}

export function subscribeMissionEvents(
  listener: MissionEventListener,
): () => void {
  missionEventListeners.add(listener)
  return () => {
    missionEventListeners.delete(listener)
  }
}

function scheduleSave(): void {
  if (saveScheduled) return
  saveScheduled = true
  queueMicrotask(() => {
    saveScheduled = false
    saveToStorage()
  })
}

function mutate(mutator: (current: StoreState) => StoreState): void {
  const previousMissions = state.missions
  state = mutator(state)
  clearQuerySnapshots()
  scheduleSave()
  notify()
  emitStatusEvents(previousMissions, state.missions)
}

function generateMissionId(missions: Mission[]): string {
  const numbers = missions
    .map((mission) => {
      const match = /^ACX-(\d+)$/.exec(mission.id)
      return match ? Number.parseInt(match[1], 10) : 0
    })
    .filter((value) => value > 0)

  const next = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  return `ACX-${String(next).padStart(4, '0')}`
}

function missionIdToReportId(missionId: string): string {
  const match = /^ACX-(\d+)$/.exec(missionId)
  const number = match ? match[1] : missionId.replace(/\D/g, '') || '0000'
  return `RPT-${number}`
}

function generateMediaId(missionId: string, existingMedia: Media[]): string {
  const prefix = `MED-${missionId}-`
  const indices = existingMedia
    .filter((item) => item.missionId === missionId)
    .map((item) => {
      const match = new RegExp(`^${prefix}(\\d+)$`).exec(item.id)
      return match ? Number.parseInt(match[1], 10) : 0
    })
    .filter((value) => value > 0)

  const next = indices.length > 0 ? Math.max(...indices) + 1 : 1
  return `${prefix}${next}`
}

function createMockDetectionsForMedia(mediaId: string, count: number): Detection[] {
  const shuffled = [...MOCK_DETECTION_LABELS].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, Math.min(count, shuffled.length))

  return selected.map((item, index) => ({
    id: `DET-${mediaId}-${index + 1}`,
    mediaId,
    label: item.label,
    confidence: 0.6 + Math.random() * 0.35,
    severity: item.severity,
    boundingBox: {
      x: 0.1 + index * 0.15,
      y: 0.2,
      w: 0.25,
      h: 0.2,
    },
    flaggedIncorrect: false,
  }))
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function loadFromStorage(): void {
  if (typeof window === 'undefined') {
    state = createSeedState()
    clearQuerySnapshots()
    return
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      state = createSeedState()
      saveToStorage()
      clearQuerySnapshots()
      return
    }

    const parsed = JSON.parse(raw) as PersistedStore
    if (parsed.version !== STORAGE_VERSION) {
      state = createSeedState()
      saveToStorage()
      clearQuerySnapshots()
      return
    }

    state = {
      missions: parsed.missions,
      reports: parsed.reports,
      media: parsed.media,
      detections: parsed.detections,
    }
    clearQuerySnapshots()
  } catch {
    state = createSeedState()
    saveToStorage()
    clearQuerySnapshots()
  }
}

export function saveToStorage(): void {
  if (typeof window === 'undefined') return

  const payload: PersistedStore = {
    version: STORAGE_VERSION,
    missions: state.missions,
    reports: state.reports,
    media: state.media,
    detections: state.detections,
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

function initStore(): void {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  loadFromStorage()

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    const previousMissions = state.missions
    loadFromStorage()
    notify()
    // Cross-tab: lets the client portal react (toasts) when ops acts elsewhere.
    emitStatusEvents(previousMissions, state.missions)
  })
}

initStore()

export function getMissions(): Mission[] {
  return state.missions
}

export function getMission(id: string): Mission | null {
  return state.missions.find((mission) => mission.id === id) ?? null
}

export function getReports(): Report[] {
  return state.reports
}

export function getReport(id: string): Report | null {
  return state.reports.find((report) => report.id === id) ?? null
}

export function getReportByMissionId(missionId: string): Report | null {
  return state.reports.find((report) => report.missionId === missionId) ?? null
}

export function getMediaByMissionId(missionId: string): Media[] {
  const key = `media:${missionId}`
  const cached = querySnapshots.get(key) as Media[] | undefined
  if (cached) return cached

  const snapshot = state.media.filter((item) => item.missionId === missionId)
  querySnapshots.set(key, snapshot)
  return snapshot
}

export function getDetectionsByMediaId(mediaId: string): Detection[] {
  const key = `detections:${mediaId}`
  const cached = querySnapshots.get(key) as Detection[] | undefined
  if (cached) return cached

  const snapshot = state.detections.filter(
    (detection) => detection.mediaId === mediaId,
  )
  querySnapshots.set(key, snapshot)
  return snapshot
}

export function createMission(input: CreateMissionInput): Mission {
  const mission: Mission = {
    id: generateMissionId(state.missions),
    clientId: input.clientId,
    status: 'pending',
    inspectionType: input.inspectionType,
    address: input.address,
    lat: input.lat,
    lng: input.lng,
    urgency: input.urgency,
    claimRef: input.claimRef?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  }

  mutate((current) => ({
    ...current,
    missions: [mission, ...current.missions],
  }))

  return mission
}

export function updateMissionStatus(id: string, status: MissionStatus): Mission {
  const existing = getMission(id)
  if (!existing) {
    throw new Error(`Mission not found: ${id}`)
  }

  const updated: Mission = {
    ...existing,
    status,
    approvedAt:
      status === 'approved' && !existing.approvedAt
        ? new Date().toISOString()
        : existing.approvedAt,
    completedAt:
      status === 'done' && !existing.completedAt
        ? new Date().toISOString()
        : existing.completedAt,
  }

  mutate((current) => ({
    ...current,
    missions: current.missions.map((mission) =>
      mission.id === id ? updated : mission,
    ),
  }))

  return updated
}

export function updateMission(id: string, patch: Partial<Mission>): Mission {
  const existing = getMission(id)
  if (!existing) {
    throw new Error(`Mission not found: ${id}`)
  }

  const updated: Mission = { ...existing, ...patch, id: existing.id }

  mutate((current) => ({
    ...current,
    missions: current.missions.map((mission) =>
      mission.id === id ? updated : mission,
    ),
  }))

  return updated
}

export function updateClientMission(
  id: string,
  input: UpdateMissionInput,
): Mission {
  const existing = getMission(id)
  if (!existing) {
    throw new Error(`Mission not found: ${id}`)
  }

  if (existing.status !== 'pending' && existing.status !== 'denied') {
    throw new Error('Only pending or denied requests can be edited')
  }

  const patch: Partial<Mission> = {
    ...input,
    claimRef: input.claimRef?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
  }
  if (existing.status === 'denied') {
    patch.status = 'pending'
    patch.denialReason = undefined
  }

  return updateMission(id, patch)
}

export function denyMission(id: string, denialReason: string): Mission {
  const existing = getMission(id)
  if (!existing) {
    throw new Error(`Mission not found: ${id}`)
  }

  if (existing.status !== 'pending') {
    throw new Error('Only pending missions can be denied')
  }

  const trimmed = denialReason.trim()
  if (trimmed.length < 10) {
    throw new Error('Denial reason must be at least 10 characters')
  }

  return updateMission(id, {
    status: 'denied',
    denialReason: trimmed,
  })
}

export function updateMissionOperatorNotes(
  id: string,
  operatorNotes: string,
): Mission {
  return updateMission(id, { operatorNotes: operatorNotes.trim() || undefined })
}

export function deleteMission(id: string): void {
  const existing = getMission(id)
  if (!existing) {
    throw new Error(`Mission not found: ${id}`)
  }

  if (existing.status !== 'pending' && existing.status !== 'denied') {
    throw new Error('Only pending or denied requests can be deleted')
  }

  const mediaIds = new Set(
    state.media.filter((item) => item.missionId === id).map((item) => item.id),
  )

  mutate((current) => ({
    ...current,
    missions: current.missions.filter((mission) => mission.id !== id),
    reports: current.reports.filter((report) => report.missionId !== id),
    media: current.media.filter((item) => item.missionId !== id),
    detections: current.detections.filter(
      (detection) => !mediaIds.has(detection.mediaId),
    ),
  }))
}

export function addMedia(missionId: string, files: AddMediaInput[]): Media[] {
  const mission = getMission(missionId)
  if (!mission) {
    throw new Error(`Mission not found: ${missionId}`)
  }

  if (files.length === 0) {
    return getMediaByMissionId(missionId)
  }

  const now = new Date().toISOString()
  const newMedia: Media[] = []
  const newDetections: Detection[] = []
  const mediaCursor = [...state.media]

  for (const file of files) {
    const id = generateMediaId(missionId, mediaCursor)
    const mediaItem: Media = {
      id,
      missionId,
      url: `https://picsum.photos/seed/${id}/800/600`,
      thumbnailUrl: `https://picsum.photos/seed/${id}/200/150`,
      filename: file.filename,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
      uploadedAt: now,
      processed: true,
    }
    newMedia.push(mediaItem)
    mediaCursor.push(mediaItem)

    const detectionCount = 1 + Math.floor(Math.random() * 2)
    newDetections.push(...createMockDetectionsForMedia(id, detectionCount))
  }

  const shouldAdvanceStatus =
    mission.status === 'approved' || mission.status === 'flying'

  mutate((current) => ({
    ...current,
    media: [...current.media, ...newMedia],
    detections: [...current.detections, ...newDetections],
    missions: shouldAdvanceStatus
      ? current.missions.map((item) =>
          item.id === missionId ? { ...item, status: 'processing' as const } : item,
        )
      : current.missions,
  }))

  return newMedia
}

export function createReportForMission(missionId: string): Report {
  const mission = getMission(missionId)
  if (!mission) {
    throw new Error(`Mission not found: ${missionId}`)
  }

  const existing = getReportByMissionId(missionId)
  if (existing) {
    return existing
  }

  const report: Report = {
    id: missionIdToReportId(missionId),
    missionId,
    summary: `Inspection report for ${mission.address}. Awaiting operator review.`,
    status: 'review',
    createdAt: new Date().toISOString(),
  }

  mutate((current) => ({
    ...current,
    reports: [...current.reports, report],
  }))

  return report
}

export function updateReport(
  reportId: string,
  patch: Partial<Pick<Report, 'summary' | 'operatorNotes'>>,
): Report {
  const existing = getReport(reportId)
  if (!existing) {
    throw new Error(`Report not found: ${reportId}`)
  }

  const updated: Report = { ...existing, ...patch, id: existing.id }

  mutate((current) => ({
    ...current,
    reports: current.reports.map((report) =>
      report.id === reportId ? updated : report,
    ),
  }))

  return updated
}

export function approveReport(missionId: string): {
  report: Report
  mission: Mission
} {
  const mission = getMission(missionId)
  if (!mission) {
    throw new Error(`Mission not found: ${missionId}`)
  }

  let report = getReportByMissionId(missionId)
  if (!report) {
    report = createReportForMission(missionId)
  }

  const now = new Date().toISOString()
  const approvedReport: Report = {
    ...report,
    status: 'approved',
    approvedAt: report.approvedAt ?? now,
  }

  const completedMission: Mission = {
    ...mission,
    status: 'done',
    completedAt: mission.completedAt ?? now,
  }

  mutate((current) => ({
    ...current,
    reports: current.reports.map((item) =>
      item.id === approvedReport.id ? approvedReport : item,
    ),
    missions: current.missions.map((item) =>
      item.id === missionId ? completedMission : item,
    ),
  }))

  return { report: approvedReport, mission: completedMission }
}

export function updateDetection(
  id: string,
  patch: Partial<Pick<Detection, 'flaggedIncorrect'>>,
): Detection {
  const existing = state.detections.find((detection) => detection.id === id)
  if (!existing) {
    throw new Error(`Detection not found: ${id}`)
  }

  const updated: Detection = { ...existing, ...patch, id: existing.id }

  mutate((current) => ({
    ...current,
    detections: current.detections.map((detection) =>
      detection.id === id ? updated : detection,
    ),
  }))

  return updated
}
