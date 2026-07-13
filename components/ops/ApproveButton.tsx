'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { mockApi } from '@/lib/mock-api'
import type { Report } from '@/types/report'

interface ApproveButtonProps {
  missionId: string
  report: Report
}

export function ApproveButton({ missionId, report }: ApproveButtonProps) {
  const router = useRouter()
  const [isApproving, setIsApproving] = useState(false)
  const isApproved = report.status === 'approved'

  const handleApprove = async () => {
    setIsApproving(true)
    try {
      await mockApi.approveReport(missionId)
      toast.success('Report approved', {
        description: 'Mission marked done and visible to client.',
      })
      router.push('/ops/missions')
    } catch (error) {
      toast.error('Could not approve report', {
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    } finally {
      setIsApproving(false)
    }
  }

  if (isApproved) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-green-900 bg-green-950/30 px-4 py-3 text-sm text-green-400">
        <CheckCircle2 className="h-4 w-4" />
        Report approved — mission marked done.
      </div>
    )
  }

  return (
    <Button
      onClick={() => void handleApprove()}
      disabled={isApproving}
      className="w-full"
    >
      {isApproving ? 'Approving…' : 'Approve Report'}
    </Button>
  )
}
