'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { MissionControl } from '@/components/ops/MissionControl'
import { SiteHeader } from '@/components/site-header'
import { mockApi } from '@/lib/mock-api'
import { useMissions } from '@/hooks/useMissions'

export default function OpsMissionsPage() {
  const router = useRouter()
  const { missions, isLoading } = useMissions()

  const handleApprove = async (id: string) => {
    try {
      await mockApi.updateMissionStatus(id, 'approved')
      toast.success('Mission approved', {
        description: `${id} cleared for flight — opening pre-flight.`,
      })
      router.push(`/ops/missions/${id}`)
    } catch (error) {
      toast.error('Could not approve mission', {
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    }
  }

  const handleDeny = async (id: string, reason: string) => {
    try {
      await mockApi.denyMission(id, reason)
      toast.success('Mission denied', {
        description: `${id} returned to client with feedback.`,
      })
    } catch (error) {
      toast.error('Could not deny mission', {
        description: error instanceof Error ? error.message : 'Please try again.',
      })
      throw error
    }
  }

  return (
    <>
      <SiteHeader title="Mission Control" />
      <main
        id="main-content"
        className="flex h-[calc(100svh-3rem)] flex-col overflow-hidden md:h-[calc(100svh-4rem)]"
      >
        <MissionControl
          missions={missions}
          isLoading={isLoading}
          onApprove={handleApprove}
          onDeny={handleDeny}
        />
      </main>
    </>
  )
}
