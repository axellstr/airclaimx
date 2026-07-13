import {
  getDetectionsByMediaId,
  getMediaByMissionId,
  getMission,
  getReportByMissionId,
} from '@/lib/mock-store'
import type { ReportData } from '@/components/reports/InspectionReportDocument'

export type { ReportData }

export function buildReportData(missionId: string): ReportData | null {
  const mission = getMission(missionId)
  const report = getReportByMissionId(missionId)
  if (!mission || !report) return null

  const media = getMediaByMissionId(missionId)
  const detectionsByMedia: Record<string, ReturnType<typeof getDetectionsByMediaId>> =
    {}

  for (const item of media) {
    detectionsByMedia[item.id] = getDetectionsByMediaId(item.id)
  }

  return { mission, media, detectionsByMedia, report }
}

export function buildReportDataHash(data: ReportData): string {
  const detections = Object.values(data.detectionsByMedia).flat()
  return JSON.stringify({
    summary: data.report.summary,
    operatorNotes: data.report.operatorNotes,
    reportStatus: data.report.status,
    missionStatus: data.mission.status,
    mediaIds: data.media.map((item) => item.id),
    detections: detections.map(
      (item) => `${item.id}:${item.flaggedIncorrect}:${item.label}`,
    ),
  })
}
