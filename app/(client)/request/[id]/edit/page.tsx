'use client'

import { notFound, redirect } from 'next/navigation'

import { AppSidebar } from '@/components/app-sidebar'
import { RequestForm } from '@/components/client/RequestForm'
import { SiteHeader } from '@/components/site-header'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { canClientEditMission } from '@/lib/mission-utils'
import { useMission } from '@/hooks/useMission'

interface EditRequestPageProps {
  params: { id: string }
}

export default function EditRequestPage({ params }: EditRequestPageProps) {
  const { mission, isLoading } = useMission(params.id)

  if (isLoading) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader title="Edit Request" />
          <LoadingSpinner />
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!mission) {
    notFound()
  }

  if (!canClientEditMission(mission.status)) {
    redirect(`/dashboard/${mission.id}`)
  }

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title={`Edit ${mission.id}`} />
        <main id="main-content" className="flex flex-1 flex-col p-6">
          <RequestForm missionId={mission.id} />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
