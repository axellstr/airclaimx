'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ClipboardListIcon,
  HelpCircleIcon,
  SettingsIcon,
} from 'lucide-react'

import { NavSecondary } from '@/components/nav-secondary'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

const navMain = [
  {
    title: 'Missions',
    url: '/ops/missions',
    icon: ClipboardListIcon,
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

export function OpsSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/ops/missions" className="flex items-center gap-2">
                <Image
                  src="/CLAIM.svg"
                  alt="AirClaim X"
                  width={157}
                  height={24}
                  className="h-6 w-auto brightness-0 dark:brightness-100"
                  priority
                />
                <span className="text-sm font-medium text-content-muted">
                  Ops
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
