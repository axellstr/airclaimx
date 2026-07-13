import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer'

import { BRAND_COLORS, SEVERITY_HEX } from '@/lib/colors'
import {
  INSPECTION_TYPE_LABELS,
  STATUS_LABELS,
} from '@/lib/constants'
import type { Detection, Severity } from '@/types/detection'
import type { Media } from '@/types/media'
import type { Mission } from '@/types/mission'
import type { Report } from '@/types/report'

export interface ReportData {
  mission: Mission
  media: Media[]
  detectionsByMedia: Record<string, Detection[]>
  report: Report
}

const BRAND = BRAND_COLORS.brand
const BRAND_DARK = BRAND_COLORS.brandDark
const TEXT_PRIMARY = '#1a1a2e'
const TEXT_SECONDARY = '#555577'
const SURFACE = '#f4f6f8'
const BORDER = '#d8dce3'

const SEVERITY_COLORS: Record<Severity, string> = SEVERITY_HEX

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 64,
    paddingHorizontal: 48,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: TEXT_PRIMARY,
    backgroundColor: '#ffffff',
  },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 8,
    fontSize: 8,
    color: TEXT_SECONDARY,
  },
  footerSignature: {
    fontSize: 8,
    color: TEXT_SECONDARY,
  },
  coverStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: BRAND,
  },
  coverBrand: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: BRAND,
    letterSpacing: 1,
  },
  coverSubtitle: {
    marginTop: 4,
    fontSize: 10,
    color: TEXT_SECONDARY,
  },
  coverTitle: {
    marginTop: 48,
    fontSize: 28,
    fontFamily: 'Helvetica-Bold',
    color: TEXT_PRIMARY,
  },
  coverMissionId: {
    marginTop: 16,
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: BRAND_DARK,
  },
  coverMetaBlock: {
    marginTop: 32,
    padding: 16,
    backgroundColor: SURFACE,
    borderRadius: 6,
    gap: 8,
  },
  coverMetaRow: {
    flexDirection: 'row',
    gap: 8,
  },
  coverMetaLabel: {
    width: 100,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: TEXT_SECONDARY,
    textTransform: 'uppercase',
  },
  coverMetaValue: {
    flex: 1,
    fontSize: 10,
    color: TEXT_PRIMARY,
  },
  statusPill: {
    alignSelf: 'flex-start',
    marginTop: 24,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: BRAND,
    borderRadius: 12,
    color: '#ffffff',
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: TEXT_PRIMARY,
    marginBottom: 12,
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: BRAND,
  },
  subsectionTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: TEXT_PRIMARY,
    marginTop: 16,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 10,
    lineHeight: 1.5,
    color: TEXT_PRIMARY,
  },
  mutedText: {
    fontSize: 9,
    color: TEXT_SECONDARY,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    padding: 12,
    backgroundColor: SURFACE,
    borderRadius: 6,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    color: BRAND_DARK,
  },
  statLabel: {
    marginTop: 4,
    fontSize: 8,
    color: TEXT_SECONDARY,
    textTransform: 'uppercase',
  },
  severityBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 4,
  },
  severitySegment: {
    height: '100%',
  },
  severityLegend: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notesBox: {
    marginTop: 8,
    padding: 12,
    backgroundColor: SURFACE,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: BRAND,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoCard: {
    width: '47%',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: 140,
    objectFit: 'cover',
    backgroundColor: SURFACE,
  },
  photoPlaceholder: {
    width: '100%',
    height: 140,
    backgroundColor: SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoMeta: {
    padding: 8,
    gap: 2,
  },
  photoAngle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: BRAND_DARK,
  },
  detectionSection: {
    marginBottom: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
  },
  detectionHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  detectionThumb: {
    width: 64,
    height: 48,
    borderRadius: 4,
    objectFit: 'cover',
    backgroundColor: SURFACE,
  },
  detectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  severityChip: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
    textTransform: 'uppercase',
  },
  detectionLabel: {
    flex: 1,
    fontSize: 9,
  },
  detectionConfidence: {
    fontSize: 9,
    color: TEXT_SECONDARY,
    width: 48,
    textAlign: 'right',
  },
  signatureBlock: {
    marginTop: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  signatureLine: {
    marginTop: 24,
    borderBottomWidth: 1,
    borderBottomColor: TEXT_PRIMARY,
    width: 240,
    paddingBottom: 4,
  },
})

function formatPdfDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

function extractAngle(filename: string, index: number): string {
  const match = /capture-([A-Z]+)\./i.exec(filename)
  if (match) return match[1].toUpperCase()
  const angles = ['N', 'NE', 'E', 'SE', 'S']
  return angles[index] ?? `P${index + 1}`
}

function countSeverities(detections: Detection[]): Record<Severity, number> {
  const counts: Record<Severity, number> = { high: 0, medium: 0, low: 0 }
  for (const detection of detections) {
    if (!detection.flaggedIncorrect) {
      counts[detection.severity] += 1
    }
  }
  return counts
}

function allDetections(data: ReportData): Detection[] {
  return Object.values(data.detectionsByMedia).flat()
}

function PageFooter({ missionId, generatedAt }: { missionId: string; generatedAt: string }) {
  return (
    <View style={styles.footer} fixed>
      <Text>
        {missionId} • Generated {formatPdfDate(generatedAt)}
      </Text>
      <Text
        render={({ pageNumber, totalPages }) => `Page ${pageNumber} / ${totalPages}`}
      />
      <Text style={styles.footerSignature}>Approved by operator ___________</Text>
    </View>
  )
}

function SeverityBar({ counts }: { counts: Record<Severity, number> }) {
  const total = counts.high + counts.medium + counts.low || 1
  const segments: { severity: Severity; flex: number }[] = [
    { severity: 'high', flex: counts.high / total },
    { severity: 'medium', flex: counts.medium / total },
    { severity: 'low', flex: counts.low / total },
  ]

  return (
    <View>
      <View style={styles.severityBar}>
        {segments.map(
          (segment) =>
            segment.flex > 0 && (
              <View
                key={segment.severity}
                style={[
                  styles.severitySegment,
                  {
                    flex: segment.flex,
                    backgroundColor: SEVERITY_COLORS[segment.severity],
                  },
                ]}
              />
            ),
        )}
      </View>
      <View style={styles.severityLegend}>
        {(['high', 'medium', 'low'] as Severity[]).map((severity) => (
          <View key={severity} style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: SEVERITY_COLORS[severity] }]}
            />
            <Text style={styles.mutedText}>
              {severity} ({counts[severity]})
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}

function PhotoCard({ item, index }: { item: Media; index: number }) {
  const angle = extractAngle(item.filename, index)

  return (
    <View style={styles.photoCard}>
      {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt prop */}
      <Image src={item.url} style={styles.photoImage} />
      <View style={styles.photoMeta}>
        <Text style={styles.photoAngle}>{angle} — {item.filename}</Text>
        <Text style={styles.mutedText}>{formatPdfDate(item.uploadedAt)}</Text>
      </View>
    </View>
  )
}

interface InspectionReportDocumentProps {
  data: ReportData
}

export function InspectionReportDocument({ data }: InspectionReportDocumentProps) {
  const { mission, media, detectionsByMedia, report } = data
  const generatedAt = new Date().toISOString()
  const detections = allDetections(data).filter((d) => !d.flaggedIncorrect)
  const severityCounts = countSeverities(detections)

  const photoPages: Media[][] = []
  for (let i = 0; i < media.length; i += 4) {
    photoPages.push(media.slice(i, i + 4))
  }
  if (photoPages.length === 0) {
    photoPages.push([])
  }

  return (
    <Document
      title={`Inspection Report ${mission.id}`}
      author="AirClaim"
      subject={`Aerial inspection report for ${mission.address}`}
    >
      {/* Cover page */}
      <Page size="A4" style={styles.page}>
        <View style={styles.coverStripe} fixed />
        <Text style={styles.coverBrand}>AirClaim</Text>
        <Text style={styles.coverSubtitle}>Aerial Inspection Platform</Text>
        <Text style={styles.coverTitle}>Aerial Inspection Report</Text>
        <Text style={styles.coverMissionId}>{mission.id}</Text>

        <View style={styles.coverMetaBlock}>
          <View style={styles.coverMetaRow}>
            <Text style={styles.coverMetaLabel}>Location</Text>
            <Text style={styles.coverMetaValue}>{mission.address}</Text>
          </View>
          <View style={styles.coverMetaRow}>
            <Text style={styles.coverMetaLabel}>Type</Text>
            <Text style={styles.coverMetaValue}>
              {INSPECTION_TYPE_LABELS[mission.inspectionType]}
            </Text>
          </View>
          <View style={styles.coverMetaRow}>
            <Text style={styles.coverMetaLabel}>Urgency</Text>
            <Text style={styles.coverMetaValue}>{mission.urgency}</Text>
          </View>
          <View style={styles.coverMetaRow}>
            <Text style={styles.coverMetaLabel}>Submitted</Text>
            <Text style={styles.coverMetaValue}>{formatPdfDate(mission.createdAt)}</Text>
          </View>
          {mission.approvedAt && (
            <View style={styles.coverMetaRow}>
              <Text style={styles.coverMetaLabel}>Approved</Text>
              <Text style={styles.coverMetaValue}>{formatPdfDate(mission.approvedAt)}</Text>
            </View>
          )}
          {mission.completedAt && (
            <View style={styles.coverMetaRow}>
              <Text style={styles.coverMetaLabel}>Completed</Text>
              <Text style={styles.coverMetaValue}>{formatPdfDate(mission.completedAt)}</Text>
            </View>
          )}
          <View style={styles.coverMetaRow}>
            <Text style={styles.coverMetaLabel}>Report ID</Text>
            <Text style={styles.coverMetaValue}>{report.id}</Text>
          </View>
        </View>

        <Text style={styles.statusPill}>{STATUS_LABELS[mission.status]}</Text>
        <PageFooter missionId={mission.id} generatedAt={generatedAt} />
      </Page>

      {/* Executive summary */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Executive Summary</Text>

        <Text style={styles.subsectionTitle}>Mission Overview</Text>
        <Text style={styles.bodyText}>
          Aerial inspection conducted at {mission.address} ({mission.lat.toFixed(5)},{' '}
          {mission.lng.toFixed(5)}). Inspection type:{' '}
          {INSPECTION_TYPE_LABELS[mission.inspectionType]}. Mission urgency: {mission.urgency}.
        </Text>

        {report.summary && (
          <>
            <Text style={styles.subsectionTitle}>Summary</Text>
            <Text style={styles.bodyText}>{report.summary}</Text>
          </>
        )}

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{media.length}</Text>
            <Text style={styles.statLabel}>Photos</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{detections.length}</Text>
            <Text style={styles.statLabel}>Detections</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{severityCounts.high}</Text>
            <Text style={styles.statLabel}>High severity</Text>
          </View>
        </View>

        <Text style={styles.subsectionTitle}>Severity Breakdown</Text>
        <SeverityBar counts={severityCounts} />

        {report.operatorNotes && (
          <>
            <Text style={styles.subsectionTitle}>Operator Notes</Text>
            <View style={styles.notesBox}>
              <Text style={styles.bodyText}>{report.operatorNotes}</Text>
            </View>
          </>
        )}

        <PageFooter missionId={mission.id} generatedAt={generatedAt} />
      </Page>

      {/* Photo evidence pages */}
      {photoPages.map((pageMedia, pageIndex) => (
        <Page key={`photos-${pageIndex}`} size="A4" style={styles.page}>
          <Text style={styles.sectionTitle}>
            Photo Evidence{photoPages.length > 1 ? ` (${pageIndex + 1}/${photoPages.length})` : ''}
          </Text>
          <View style={styles.photoGrid}>
            {pageMedia.map((item, index) => (
              <PhotoCard
                key={item.id}
                item={item}
                index={pageIndex * 4 + index}
              />
            ))}
          </View>
          {pageMedia.length === 0 && (
            <Text style={styles.mutedText}>No photos captured for this mission.</Text>
          )}
          <PageFooter missionId={mission.id} generatedAt={generatedAt} />
        </Page>
      ))}

      {/* Detections page */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Detection Results</Text>

        {media.map((item, mediaIndex) => {
          const itemDetections = (detectionsByMedia[item.id] ?? []).filter(
            (d) => !d.flaggedIncorrect,
          )
          if (itemDetections.length === 0) return null

          return (
            <View key={item.id} style={styles.detectionSection}>
              <View style={styles.detectionHeader}>
                {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt prop */}
                <Image
                  src={item.thumbnailUrl ?? item.url}
                  style={styles.detectionThumb}
                />
                <View>
                  <Text style={styles.photoAngle}>
                    {extractAngle(item.filename, mediaIndex)} — {item.filename}
                  </Text>
                  <Text style={styles.mutedText}>
                    {itemDetections.length} detection
                    {itemDetections.length === 1 ? '' : 's'}
                  </Text>
                </View>
              </View>
              {itemDetections.map((detection) => (
                <View key={detection.id} style={styles.detectionRow}>
                  <Text
                    style={[
                      styles.severityChip,
                      { backgroundColor: SEVERITY_COLORS[detection.severity] },
                    ]}
                  >
                    {detection.severity}
                  </Text>
                  <Text style={styles.detectionLabel}>{detection.label}</Text>
                  <Text style={styles.detectionConfidence}>
                    {Math.round(detection.confidence * 100)}%
                  </Text>
                </View>
              ))}
            </View>
          )
        })}

        {detections.length === 0 && (
          <Text style={styles.mutedText}>No detections recorded for this mission.</Text>
        )}

        <View style={styles.signatureBlock}>
          <Text style={styles.bodyText}>
            Total detections: {detections.length} (High: {severityCounts.high}, Medium:{' '}
            {severityCounts.medium}, Low: {severityCounts.low})
          </Text>
          <Text style={styles.mutedText}>Operator approval signature</Text>
          <View style={styles.signatureLine} />
        </View>

        <PageFooter missionId={mission.id} generatedAt={generatedAt} />
      </Page>
    </Document>
  )
}
