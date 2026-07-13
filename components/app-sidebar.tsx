'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  HelpCircleIcon,
  LayoutDashboardIcon,
  SettingsIcon,
} from 'lucide-react'

import { NavMain } from '@/components/nav-main'
import { NavSecondary } from '@/components/nav-secondary'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

const navMain = [
  {
    title: 'Inspections',
    url: '/dashboard',
    icon: LayoutDashboardIcon,
  },
]

const navSecondary = [
  {
    title: 'Settings',
    url: '/settings',
    icon: SettingsIcon,
  },
  {
    title: 'Get Help',
    url: '/help',
    icon: HelpCircleIcon,
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/dashboard" className="flex items-center">
                <Image
                  src="/CLAIM.svg"
                  alt="AirClaim X"
                  width={157}
                  height={24}
                  className="h-6 w-auto brightness-0 dark:brightness-100"
                  priority
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
