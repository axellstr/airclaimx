export interface Report {
  id: string
  missionId: string
  pdfUrl?: string
  summary?: string
  operatorNotes?: string
  status: ReportStatus
  createdAt: string
  approvedAt?: string
}

export type ReportStatus = 'draft' | 'review' | 'approved'
