'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

import { PortalSwitcher } from '@/components/shared/PortalSwitcher'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

interface SiteHeaderProps {
  title?: string
  showBack?: boolean
  backHref?: string
  backLabel?: string
}

export function SiteHeader({
  title = 'Inspections',
  showBack,
  backHref,
  backLabel = 'Back',
}: SiteHeaderProps) {
  const pathname = usePathname()
  const editMatch = /^\/request\/([^/]+)\/edit$/.exec(pathname)
  const isRequestPage = pathname === '/request' || Boolean(editMatch)

  const resolvedBackHref =
    backHref ?? (editMatch ? `/dashboard/${editMatch[1]}` : '/dashboard')
  const resolvedBackLabel =
    backLabel ?? (editMatch ? 'Back to inspection' : 'Back to dashboard')
  const shouldShowBack = showBack ?? isRequestPage

  return (
    <header className="group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 flex h-12 shrink-0 items-center gap-2 border-b border-surface-border transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        {shouldShowBack && (
          <Button variant="ghost" size="sm" asChild>
            <Link href={resolvedBackHref} aria-label={resolvedBackLabel}>
              <ArrowLeft className="h-4 w-4 sm:mr-1" />
              <span className="hidden sm:inline">{resolvedBackLabel}</span>
            </Link>
          </Button>
        )}
        <h1
          tabIndex={-1}
          className="text-base font-medium text-content-primary outline-none"
        >
          {title}
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <PortalSwitcher />
        </div>
      </div>
    </header>
  )
}
