import {
  addMedia,
  approveReport,
  createMission,
  createReportForMission,
  deleteMission,
  denyMission,
  getDetectionsByMediaId,
  getMediaByMissionId,
  getMission,
  getMissions,
  getReport,
  getReportByMissionId,
  resetStore,
  updateClientMission,
  updateDetection,
  updateMissionOperatorNotes,
  updateMissionStatus,
  updateReport,
  type AddMediaInput,
  type CreateMissionInput,
  type UpdateMissionInput,
} from '@/lib/mock-store'
import type { Detection } from '@/types/detection'
import type { Media } from '@/types/media'
import type { Mission, MissionStatus } from '@/types/mission'
import type { Report } from '@/types/report'

export type { AddMediaInput, CreateMissionInput, UpdateMissionInput }

function resolve<T>(value: T): Promise<T> {
  return Promise.resolve(value)
}

export const mockApi = {
  getMissions(): Promise<Mission[]> {
    return resolve(getMissions())
  },

  getMission(id: string): Promise<Mission | null> {
    return resolve(getMission(id))
  },

  createMission(data: CreateMissionInput): Promise<Mission> {
    return resolve(createMission(data))
  },

  updateClientMission(
    id: string,
    data: UpdateMissionInput,
  ): Promise<Mission> {
    return resolve(updateClientMission(id, data))
  },

  deleteMission(id: string): Promise<void> {
    return resolve(deleteMission(id))
  },

  updateMissionStatus(id: string, status: MissionStatus): Promise<Mission> {
    return resolve(updateMissionStatus(id, status))
  },

  denyMission(id: string, denialReason: string): Promise<Mission> {
    return resolve(denyMission(id, denialReason))
  },

  updateMissionOperatorNotes(id: string, notes: string): Promise<Mission> {
    return resolve(updateMissionOperatorNotes(id, notes))
  },

  resetStore(): Promise<void> {
    return resolve(resetStore())
  },

  getReport(id: string): Promise<Report | null> {
    return resolve(getReport(id))
  },

  getReportByMissionId(missionId: string): Promise<Report | null> {
    return resolve(getReportByMissionId(missionId))
  },

  getMediaByMissionId(missionId: string): Promise<Media[]> {
    return resolve(getMediaByMissionId(missionId))
  },

  getDetectionsByMediaId(mediaId: string): Promise<Detection[]> {
    return resolve(getDetectionsByMediaId(mediaId))
  },

  addMedia(missionId: string, files: AddMediaInput[]): Promise<Media[]> {
    return resolve(addMedia(missionId, files))
  },

  createReportForMission(missionId: string): Promise<Report> {
    return resolve(createReportForMission(missionId))
  },

  updateReport(
    reportId: string,
    patch: Partial<Pick<Report, 'summary' | 'operatorNotes'>>,
  ): Promise<Report> {
    return resolve(updateReport(reportId, patch))
  },

  approveReport(missionId: string): Promise<{
    report: Report
    mission: Mission
  }> {
    return resolve(approveReport(missionId))
  },

  updateDetection(
    id: string,
    patch: Partial<Pick<Detection, 'flaggedIncorrect'>>,
  ): Promise<Detection> {
    return resolve(updateDetection(id, patch))
  },
}
