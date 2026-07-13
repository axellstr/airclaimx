'use client'

import { AppSidebar } from '@/components/app-sidebar'
import { SiteHeader } from '@/components/site-header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

const faqs = [
  {
    q: 'How do I submit a new inspection?',
    a: 'Go to New Request in the sidebar, enter the site address and details, then submit. An operator will approve or request changes.',
  },
  {
    q: 'What happens after approval?',
    a: 'Operators schedule a drone flight, capture photos, run AI detections, and publish a report for your review.',
  },
  {
    q: 'Can I edit a denied request?',
    a: 'Yes. Open the inspection, review the denial reason, edit the details, and resubmit.',
  },
]

export default function HelpPage() {
  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Help" />
        <main id="main-content" className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h1 className="text-xl font-bold text-content-primary">Help & FAQ</h1>
            <p className="mt-1 text-sm text-content-secondary">
              Quick answers about the AirClaim X inspection workflow.
            </p>
          </div>
          <div className="space-y-4">
            {faqs.map((item) => (
              <article
                key={item.q}
                className="rounded-card border border-surface-border bg-surface-card p-5"
              >
                <h2 className="font-semibold text-content-primary">{item.q}</h2>
                <p className="mt-2 text-sm text-content-secondary">{item.a}</p>
              </article>
            ))}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
