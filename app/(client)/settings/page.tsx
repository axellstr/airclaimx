'use client'

import { AppSidebar } from '@/components/app-sidebar'
import { SiteHeader } from '@/components/site-header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

export default function SettingsPage() {
  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Settings" />
        <main id="main-content" className="flex flex-1 flex-col gap-4 p-6">
          <h1 className="text-xl font-bold text-content-primary">Settings</h1>
          <p className="text-sm text-content-secondary">
            Account preferences, notifications, and billing will be available when
            backend authentication is connected.
          </p>
          <div className="rounded-card border border-dashed border-surface-border bg-surface-card p-8 text-center text-sm text-content-muted">
            Coming soon
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
