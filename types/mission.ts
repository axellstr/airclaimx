export interface Mission {
  id: string
  clientId: string
  status: MissionStatus
  inspectionType: InspectionType
  address: string
  lat: number
  lng: number
  urgency: Urgency
  claimRef?: string
  notes?: string
  denialReason?: string
  operatorNotes?: string
  createdAt: string
  approvedAt?: string
  completedAt?: string
}

export type MissionStatus =
  | 'pending'
  | 'approved'
  | 'flying'
  | 'processing'
  | 'review'
  | 'done'
  | 'denied'

export type InspectionType =
  | 'accident'
  | 'property'
  | 'construction'
  | 'solar'

export type Urgency = 'normal' | 'urgent'
