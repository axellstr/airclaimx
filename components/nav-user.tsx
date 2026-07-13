'use client'

import { useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import {
  LogOutIcon,
  MoreVerticalIcon,
  PlayIcon,
  RotateCcwIcon,
  SquareIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useCurrentUser } from '@/lib/auth-mock'
import {
  DEMO_MISSION_ID,
  isDemoRunning,
  startDemo,
  stopDemo,
  subscribeDemoState,
} from '@/lib/demo-driver'
import { mockApi } from '@/lib/mock-api'
import { getInitials } from '@/lib/utils'

export function NavUser() {
  const { isMobile } = useSidebar()
  const router = useRouter()
  const { user, signOut } = useCurrentUser()
  const demoRunning = useSyncExternalStore(
    subscribeDemoState,
    isDemoRunning,
    () => false,
  )

  if (!user) return null

  const displayName = user.fullName ?? user.email
  const initials = getInitials(displayName)

  const handleLogout = () => {
    signOut()
    toast.success('Signed out')
    router.push('/login')
  }

  const handleToggleDemo = () => {
    if (demoRunning) {
      stopDemo()
      toast.info('Demo scenario stopped')
      return
    }

    if (startDemo()) {
      toast.info('Demo scenario running', {
        description: `${DEMO_MISSION_ID} will progress through the full lifecycle. Keep this tab visible.`,
      })
    } else {
      toast.error('Could not start demo', {
        description: `Mission ${DEMO_MISSION_ID} was not found. Try resetting demo data.`,
      })
    }
  }

  const handleResetDemo = async () => {
    try {
      stopDemo()
      await mockApi.resetStore()
      toast.success('Demo data reset', {
        description: 'Missions, reports, and media have been restored.',
      })
      router.refresh()
    } catch (error) {
      toast.error('Could not reset demo data', {
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg grayscale">
                <AvatarImage src="" alt={displayName} />
                <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{displayName}</span>
                <span className="truncate text-xs text-content-muted">
                  {user.email}
                </span>
              </div>
              <MoreVerticalIcon className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src="" alt={displayName} />
                  <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{displayName}</span>
                  <span className="truncate text-xs text-content-muted">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleToggleDemo}>
              {demoRunning ? <SquareIcon /> : <PlayIcon />}
              {demoRunning ? 'Stop demo scenario' : 'Run demo scenario'}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void handleResetDemo()}>
              <RotateCcwIcon />
              Reset demo data
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleLogout}>
              <LogOutIcon />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
