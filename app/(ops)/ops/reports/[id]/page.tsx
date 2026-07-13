'use client'

import { notFound } from 'next/navigation'

import { ReportReview } from '@/components/ops/ReportReview'
import { PageBreadcrumb } from '@/components/shared/PageBreadcrumb'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { SiteHeader } from '@/components/site-header'
import { useMission } from '@/hooks/useMission'
import { useReportById } from '@/hooks/useReportById'

interface OpsReportReviewPageProps {
  params: { id: string }
}

export default function OpsReportReviewPage({ params }: OpsReportReviewPageProps) {
  const { report, isLoading: reportLoading } = useReportById(params.id)
  const missionId = report?.missionId ?? ''
  const { mission, isLoading: missionLoading } = useMission(missionId)

  const isLoading = reportLoading || (report !== null && missionLoading)

  if (isLoading) {
    return (
      <>
        <SiteHeader title="Report Review" />
        <LoadingSpinner />
      </>
    )
  }

  if (!report || !mission) {
    notFound()
  }

  return (
    <>
      <SiteHeader title="Report Review" />
      <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <PageBreadcrumb
          items={[
            { label: 'Missions', href: '/ops/missions' },
            { label: mission.id, href: `/ops/missions/${mission.id}` },
            { label: report.id },
          ]}
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-mono text-xl font-bold text-brand">{report.id}</h1>
            <p className="mt-1 text-sm text-content-secondary">
              Mission {mission.id} — {mission.address}
            </p>
          </div>
          <StatusBadge status={mission.status} />
        </div>

        <ReportReview mission={mission} report={report} />
      </main>
    </>
  )
}
