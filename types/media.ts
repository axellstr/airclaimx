export interface Media {
  id: string
  missionId: string
  url: string
  thumbnailUrl?: string
  filename: string
  mimeType: string
  sizeBytes: number
  uploadedAt: string
  processed: boolean
}
