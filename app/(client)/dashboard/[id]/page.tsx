'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { notFound } from 'next/navigation'
import { AlertCircle, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { AppSidebar } from '@/components/app-sidebar'
import { LocationMap } from '@/components/client/LocationMap'
import { ReportViewer } from '@/components/client/ReportViewer'
import { MissionMetaStrip } from '@/components/shared/MissionMetaStrip'
import { PageBreadcrumb } from '@/components/shared/PageBreadcrumb'
import { SiteHeader } from '@/components/site-header'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { canClientEditMission } from '@/lib/mission-utils'
import { mockApi } from '@/lib/mock-api'
import { useMission } from '@/hooks/useMission'

interface ReportPageProps {
  params: { id: string }
}

export default function ReportPage({ params }: ReportPageProps) {
  const router = useRouter()
  const { mission, isLoading } = useMission(params.id)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!mission) return

    setIsDeleting(true)
    try {
      await mockApi.deleteMission(mission.id)
      toast.success('Request deleted', {
        description: `${mission.id} has been removed.`,
      })
      router.push('/dashboard')
    } catch (error) {
      toast.error('Could not delete request', {
        description:
          error instanceof Error ? error.message : 'Please try again.',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader title="Inspection" />
          <LoadingSpinner />
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!mission) {
    notFound()
  }

  const canManage = canClientEditMission(mission.status)

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title={mission.id} />
        <main id="main-content" className="flex flex-1 flex-col gap-6 p-6">
          <PageBreadcrumb
            items={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: mission.id },
            ]}
          />

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-mono text-xl font-bold text-brand">{mission.id}</h1>
              <p className="mt-1 text-sm text-content-secondary">{mission.address}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={mission.status} />
              {canManage && (
                <>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/request/${mission.id}/edit`}>
                      <Pencil className="h-4 w-4" />
                      Edit
                    </Link>
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </>
              )}
            </div>
          </div>

          {mission.status === 'denied' && mission.denialReason && (
            <div
              className="flex flex-wrap items-start justify-between gap-4 rounded-md border border-red-900 bg-red-950/30 p-4"
              role="alert"
            >
              <div className="flex gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                <div>
                  <p className="text-sm font-medium text-red-400">Request denied</p>
                  <p className="mt-1 text-sm text-content-secondary">
                    {mission.denialReason}
                  </p>
                </div>
              </div>
              <Button size="sm" asChild>
                <Link href={`/request/${mission.id}/edit`}>
                  Edit and resubmit
                </Link>
              </Button>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
            <MissionMetaStrip mission={mission} />

            <LocationMap
              lat={mission.lat}
              lng={mission.lng}
              height={300}
              className="rounded-card"
            />
          </div>

          <ReportViewer mission={mission} />
        </main>

        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete inspection request?</DialogTitle>
              <DialogDescription>
                This will permanently remove {mission.id} and cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                aria-busy={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
