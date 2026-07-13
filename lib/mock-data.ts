import type { Detection } from '@/types/detection'
import type { Media } from '@/types/media'
import type { Mission } from '@/types/mission'
import type { Report } from '@/types/report'

const daysAgo = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

export const MOCK_MISSIONS: Mission[] = [
  {
    id: 'ACX-0001',
    clientId: 'client-1',
    status: 'pending',
    inspectionType: 'property',
    address: '12 Ledra Street, Nicosia 1011',
    lat: 35.1725,
    lng: 33.3625,
    urgency: 'urgent',
    claimRef: 'CLM-2026-001',
    notes: 'Storm damage to roof tiles reported by policyholder.',
    createdAt: daysAgo(2),
  },
  {
    id: 'ACX-0002',
    clientId: 'client-1',
    status: 'approved',
    inspectionType: 'accident',
    address: '45 Anexartisias Avenue, Limassol 3040',
    lat: 34.6786,
    lng: 33.0413,
    urgency: 'normal',
    claimRef: 'CLM-2026-002',
    notes: 'Vehicle collision damage to commercial facade.',
    createdAt: daysAgo(5),
    approvedAt: daysAgo(4),
  },
  {
    id: 'ACX-0003',
    clientId: 'client-1',
    status: 'flying',
    inspectionType: 'construction',
    address: '8 Piale Pasha, Larnaca 6027',
    lat: 34.9075,
    lng: 33.6363,
    urgency: 'urgent',
    claimRef: 'CLM-2026-003',
    notes: 'Scaffolding collapse — site access from north gate.',
    createdAt: daysAgo(8),
    approvedAt: daysAgo(7),
  },
  {
    id: 'ACX-0004',
    clientId: 'client-1',
    status: 'processing',
    inspectionType: 'solar',
    address: '99 Mesogi Avenue, Paphos 8280',
    lat: 34.7973,
    lng: 32.4297,
    urgency: 'normal',
    claimRef: 'CLM-2026-004',
    notes: 'Panel damage assessment after hailstorm.',
    createdAt: daysAgo(12),
    approvedAt: daysAgo(11),
  },
  {
    id: 'ACX-0005',
    clientId: 'client-1',
    status: 'review',
    inspectionType: 'property',
    address: '156 Archangelos Avenue, Strovolos, Nicosia 2046',
    lat: 35.1408,
    lng: 33.3269,
    urgency: 'normal',
    claimRef: 'CLM-2026-005',
    notes: 'Water ingress following pipe burst on upper floor.',
    createdAt: daysAgo(18),
    approvedAt: daysAgo(16),
  },
  {
    id: 'ACX-0006',
    clientId: 'client-1',
    status: 'done',
    inspectionType: 'accident',
    address: '3 Franklin Roosevelt Avenue, Limassol 3011',
    lat: 34.6604,
    lng: 33.0102,
    urgency: 'normal',
    claimRef: 'CLM-2026-006',
    notes: 'Multi-vehicle incident — structural assessment complete.',
    createdAt: daysAgo(25),
    approvedAt: daysAgo(23),
    completedAt: daysAgo(20),
  },
  {
    id: 'ACX-0007',
    clientId: 'client-1',
    status: 'denied',
    inspectionType: 'property',
    address: '22 Nissi Avenue, Ayia Napa 5330',
    lat: 34.9885,
    lng: 33.9823,
    urgency: 'urgent',
    claimRef: 'CLM-2026-007',
    notes: 'Coastal erosion claim — requested expedited survey.',
    denialReason:
      'Site is within a restricted airspace zone. Please provide alternative coordinates or contact ops for manual review.',
    createdAt: daysAgo(3),
  },
]

export const MOCK_REPORTS: Report[] = [
  {
    id: 'RPT-0005',
    missionId: 'ACX-0005',
    summary:
      'Drone inspection identified water staining on ceiling and upper wall surfaces consistent with recent pipe burst. Roof membrane appears intact. Recommend interior drying and plaster repair.',
    operatorNotes:
      'Client notified of draft findings. Awaiting final sign-off before release.',
    status: 'review',
    createdAt: daysAgo(14),
  },
  {
    id: 'RPT-0006',
    missionId: 'ACX-0006',
    summary:
      'Structural assessment of impacted facade complete. Minor cracking observed on load-bearing column — within acceptable tolerance. No immediate safety concerns.',
    operatorNotes:
      'Full photo set reviewed. Detections confirmed by operator. Report approved for client delivery.',
    status: 'approved',
    createdAt: daysAgo(21),
    approvedAt: daysAgo(20),
  },
]

function createMedia(
  id: string,
  missionId: string,
  filename: string,
  days: number,
): Media {
  return {
    id,
    missionId,
    url: `https://picsum.photos/seed/${id}/800/600`,
    thumbnailUrl: `https://picsum.photos/seed/${id}/200/150`,
    filename,
    mimeType: 'image/jpeg',
    sizeBytes: 2_400_000,
    uploadedAt: daysAgo(days),
    processed: true,
  }
}

export const MOCK_MEDIA: Media[] = [
  createMedia('MED-ACX-0004-1', 'ACX-0004', 'solar-panel-aerial-01.jpg', 10),
  createMedia('MED-ACX-0004-2', 'ACX-0004', 'solar-panel-aerial-02.jpg', 10),
  createMedia('MED-ACX-0005-1', 'ACX-0005', 'ceiling-staining-01.jpg', 14),
  createMedia('MED-ACX-0005-2', 'ACX-0005', 'wall-damage-01.jpg', 14),
  createMedia('MED-ACX-0005-3', 'ACX-0005', 'roof-overview-01.jpg', 14),
  createMedia('MED-ACX-0006-1', 'ACX-0006', 'facade-crack-01.jpg', 21),
  createMedia('MED-ACX-0006-2', 'ACX-0006', 'facade-wide-01.jpg', 21),
  createMedia('MED-ACX-0006-3', 'ACX-0006', 'column-detail-01.jpg', 21),
]

export const MOCK_DETECTIONS: Detection[] = [
  {
    id: 'DET-MED-ACX-0004-1-1',
    mediaId: 'MED-ACX-0004-1',
    label: 'Surface crack',
    confidence: 0.87,
    severity: 'low',
    boundingBox: { x: 0.3, y: 0.4, w: 0.2, h: 0.15 },
    flaggedIncorrect: false,
  },
  {
    id: 'DET-MED-ACX-0004-2-1',
    mediaId: 'MED-ACX-0004-2',
    label: 'Structural anomaly',
    confidence: 0.72,
    severity: 'medium',
    boundingBox: { x: 0.5, y: 0.3, w: 0.25, h: 0.2 },
    flaggedIncorrect: false,
  },
  {
    id: 'DET-MED-ACX-0005-1-1',
    mediaId: 'MED-ACX-0005-1',
    label: 'Water staining',
    confidence: 0.94,
    severity: 'high',
    boundingBox: { x: 0.2, y: 0.15, w: 0.5, h: 0.35 },
    flaggedIncorrect: false,
  },
  {
    id: 'DET-MED-ACX-0005-2-1',
    mediaId: 'MED-ACX-0005-2',
    label: 'Water staining',
    confidence: 0.88,
    severity: 'medium',
    boundingBox: { x: 0.1, y: 0.2, w: 0.4, h: 0.3 },
    flaggedIncorrect: false,
  },
  {
    id: 'DET-MED-ACX-0006-1-1',
    mediaId: 'MED-ACX-0006-1',
    label: 'Surface crack',
    confidence: 0.91,
    severity: 'medium',
    boundingBox: { x: 0.35, y: 0.45, w: 0.15, h: 0.25 },
    flaggedIncorrect: false,
  },
  {
    id: 'DET-MED-ACX-0006-2-1',
    mediaId: 'MED-ACX-0006-2',
    label: 'Roof damage',
    confidence: 0.76,
    severity: 'low',
    boundingBox: { x: 0.6, y: 0.1, w: 0.2, h: 0.15 },
    flaggedIncorrect: true,
  },
]
