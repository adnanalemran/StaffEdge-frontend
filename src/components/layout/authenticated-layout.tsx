import { useEffect } from 'react'
import { Outlet, useNavigate } from '@tanstack/react-router'
import { getCookie } from '@/lib/cookies'
import { cn } from '@/lib/utils'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { SkipToMain } from '@/components/skip-to-main'
import { useAuthStore } from '@/stores/auth-store'
import { getCurrentUser } from '@/services/user-service'
import { RoleRestrictionHandler } from '@/components/role-restriction-modals'
import { GlobalWorkTimerOverlay } from '@/components/global-work-timer-overlay'

type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const defaultOpen = getCookie('sidebar_state') !== 'false'
  const { accessToken, user, setAccessToken, setUser } = useAuthStore(
    (state) => state.auth
  )
  const navigate = useNavigate()

  useEffect(() => {
    if (accessToken) return
    navigate({ to: '/sign-in', replace: true })
  }, [accessToken, navigate])

  useEffect(() => {
    if (!accessToken || user) return

    let isCancelled = false

    const fetchUser = async () => {
      try {
        const { token, user: fetchedUser } = await getCurrentUser()
        if (isCancelled) return
        if (token) {
          setAccessToken(token)
        }
        setUser(fetchedUser)
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error('Failed to fetch current user', error)
        }
      }
    }

    fetchUser()

    return () => {
      isCancelled = true
    }
  }, [accessToken, user, setAccessToken, setUser])

  if (!accessToken) {
    return null
  }

  return (
    <SearchProvider>
      <LayoutProvider>
        <RoleRestrictionHandler />
        <SidebarProvider defaultOpen={defaultOpen}>
          <SkipToMain />
          <AppSidebar />
          <SidebarInset
            className={cn(
              // Set content container, so we can use container queries
              '@container/content',

              // If layout is fixed, set the height
              // to 100svh to prevent overflow
              'has-data-[layout=fixed]:h-svh',

              // If layout is fixed and sidebar is inset,
              // set the height to 100svh - spacing (total margins) to prevent overflow
              'peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]'
            )}
          >
            {children ?? <Outlet />}
          </SidebarInset>
          <GlobalWorkTimerOverlay />
        </SidebarProvider>
      </LayoutProvider>
    </SearchProvider>
  )
}
