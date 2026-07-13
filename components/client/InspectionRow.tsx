'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AlertTriangle, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TableCell, TableRow } from '@/components/ui/table'
import { INSPECTION_TYPE_LABELS } from '@/lib/constants'
import { canClientEditMission } from '@/lib/mission-utils'
import { mockApi } from '@/lib/mock-api'
import { formatDate } from '@/lib/utils'
import type { Mission } from '@/types/mission'

interface InspectionRowProps {
  mission: Mission
}

export function InspectionRow({ mission }: InspectionRowProps) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const canManage = canClientEditMission(mission.status)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await mockApi.deleteMission(mission.id)
      toast.success('Request deleted', {
        description: `${mission.id} has been removed.`,
      })
      setDeleteOpen(false)
    } catch (error) {
      toast.error('Could not delete request', {
        description:
          error instanceof Error ? error.message : 'Please try again.',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <TableRow className="animate-in fade-in slide-in-from-bottom-2 border-surface-border hover:bg-surface-elevated duration-300">
        <TableCell className="font-mono text-sm">
          <Link
            href={`/dashboard/${mission.id}`}
            className="text-brand hover:underline"
          >
            {mission.id}
          </Link>
        </TableCell>
        <TableCell className="text-sm text-content-secondary">
          <div className="flex items-center gap-2">
            {mission.urgency === 'urgent' && (
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-status-pending"
                aria-label="Urgent"
              />
            )}
            <Link
              href={`/dashboard/${mission.id}`}
              className="hover:text-brand hover:underline"
            >
              {mission.address}
            </Link>
          </div>
        </TableCell>
        <TableCell className="text-sm text-content-secondary">
          {INSPECTION_TYPE_LABELS[mission.inspectionType]}
        </TableCell>
        <TableCell>
          <StatusBadge status={mission.status} size="sm" />
        </TableCell>
        <TableCell className="text-sm text-content-muted">
          {formatDate(mission.createdAt)}
        </TableCell>
        <TableCell className="text-right">
          {canManage ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-content-muted hover:text-content-primary"
                  aria-label={`Actions for ${mission.id}`}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="border-surface-border bg-surface-card">
                <DropdownMenuItem asChild>
                  <Link
                    href={`/request/${mission.id}/edit`}
                    className="flex cursor-pointer items-center gap-2"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit request
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="flex cursor-pointer items-center gap-2 text-red-400 focus:text-red-400"
                  onSelect={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete request
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <span className="text-xs text-content-muted">—</span>
          )}
        </TableCell>
      </TableRow>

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
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
