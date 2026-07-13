'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCurrentUser } from '@/lib/auth-mock'

const portals = [
  { href: '/dashboard', label: 'Client portal', role: 'client' as const },
  { href: '/ops/missions', label: 'Ops portal', role: 'operator' as const },
]

export function PortalSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, switchRole } = useCurrentUser()

  if (process.env.NODE_ENV === 'production') {
    return null
  }

  const activePortal = pathname.startsWith('/ops') ? 'Ops portal' : 'Client portal'
  const roleLabel = user?.role === 'operator' ? 'Operator' : 'Client'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="max-w-[10rem] border-surface-border text-content-secondary hover:text-content-primary sm:max-w-none"
        >
          <span className="truncate">
            Dev: {roleLabel} · {activePortal}
          </span>
          <ChevronDown className="ml-1 h-4 w-4 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="border-surface-border bg-surface-card">
        {portals.map((portal) => (
          <DropdownMenuItem
            key={portal.href}
            onSelect={() => {
              switchRole(portal.role)
              router.push(portal.href)
            }}
          >
            {portal.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
