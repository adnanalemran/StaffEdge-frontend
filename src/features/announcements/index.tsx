import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { AnnouncementsDialogs } from './components/announcements-dialogs'
import { AnnouncementsPrimaryButtons } from './components/announcements-primary-buttons'
import { AnnouncementsProvider } from './components/announcements-provider'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { DataTable } from '@/components/reused/table/data-table'
import { columns } from './components/columns'
import { useAuthStore } from '@/stores/auth-store'
import { USER_ROLES } from '@/components/layout/data/sidebar-data'

export function Announcements() {
  const { user } = useAuthStore((state) => state.auth)
  const userRole = user?.userRole

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      try {
        const res = await http.get('/Announcement')
        return res?.data || []
      } catch {
        return []
      }
    },
  })

  // Filter announcements based on user role and target audience
  const filteredAnnouncements = announcements.filter((announcement: any) => {
    if (!announcement.isActive) return false
    if (announcement.targetAudience === 'all') return true
    if (userRole === USER_ROLES.ADMIN && announcement.targetAudience === 'admin')
      return true
    if (userRole === USER_ROLES.EMPLOYEE && announcement.targetAudience === 'employee')
      return true
    return false
  })

  return (
    <AnnouncementsProvider>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <NotificationBell />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Announcements</h2>
            <p className='text-muted-foreground'>
              View and manage company announcements and notifications.
            </p>
          </div>
          {userRole === USER_ROLES.ADMIN && <AnnouncementsPrimaryButtons />}
        </div>
        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <p className='text-sm text-muted-foreground'>Loading announcements...</p>
          </div>
        ) : (
          <DataTable data={filteredAnnouncements} columns={columns} />
        )}
      </Main>

      {userRole === USER_ROLES.ADMIN && <AnnouncementsDialogs />}
    </AnnouncementsProvider>
  )
}

