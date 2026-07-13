'use client'

import { OpsSidebar } from '@/components/ops-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

export default function OpsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <OpsSidebar variant="inset" />
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  )
}
