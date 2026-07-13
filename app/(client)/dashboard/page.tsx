'use client'

import Link from 'next/link'
import { useState } from 'react'

import { ChartAreaInteractive } from '@/components/chart-area-interactive'
import { InspectionTable } from '@/components/client/InspectionTable'
import { MissionsMap } from '@/components/shared/MissionsMap'
import { SectionCards } from '@/components/section-cards'
import { SiteHeader } from '@/components/site-header'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { AppSidebar } from '@/components/app-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useMissions } from '@/hooks/useMissions'

export default function DashboardPage() {
  const { missions, isLoading } = useMissions()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedMission =
    missions.find((mission) => mission.id === selectedId) ?? null

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <main id="main-content" className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="grid items-stretch gap-4 px-4 md:gap-6 lg:grid-cols-5 lg:px-6 [&>*]:min-h-0">
                <div className="flex flex-col lg:col-span-2">
                  <SectionCards />
                </div>
                <div className="flex flex-col lg:col-span-3">
                  <ChartAreaInteractive />
                </div>
              </div>

              <div className="relative px-4 lg:px-6">
                <MissionsMap
                  missions={missions}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  className="h-[320px] lg:h-[420px]"
                />
                {selectedMission && (
                  <div className="absolute bottom-3 right-3 w-64 max-w-[calc(100%-1.5rem)] rounded-card border border-surface-border bg-surface-base/90 p-3 shadow-lg backdrop-blur-sm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-content-primary">
                        {selectedMission.id}
                      </span>
                      <StatusBadge status={selectedMission.status} size="sm" />
                    </div>
                    <p className="mt-1 truncate text-xs text-content-secondary">
                      {selectedMission.address}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 h-7 w-full text-xs"
                      asChild
                    >
                      <Link href={`/dashboard/${selectedMission.id}`}>
                        View inspection
                      </Link>
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-4 px-4 lg:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-content-primary">
                      Your inspections
                    </h2>
                    <p className="mt-1 text-sm text-content-muted">
                      Track status and open reports when complete.
                    </p>
                  </div>
                  <Button asChild>
                    <Link href="/request">New request</Link>
                  </Button>
                </div>
                <InspectionTable missions={missions} isLoading={isLoading} />
              </div>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
