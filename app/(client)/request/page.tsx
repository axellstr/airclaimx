'use client'

import { AppSidebar } from '@/components/app-sidebar'
import { RequestForm } from '@/components/client/RequestForm'
import { SiteHeader } from '@/components/site-header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

export default function RequestPage() {
  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="New Request" />
        <main id="main-content" className="flex flex-1 flex-col p-6">
          <RequestForm />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
