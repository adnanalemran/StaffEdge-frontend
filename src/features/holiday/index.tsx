import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { HolidayProvider } from './components/holiday-provider'
import { HolidayPrimaryButtons } from './components/holiday-primary-buttons'
import { HolidayDialogs } from './components/holiday-dialogs'
import { DataTable } from '@/components/reused/table/data-table'
import { useColumns } from './components/columns'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { useAuthStore } from '@/stores/auth-store'

export function Holiday() {
  const { auth } = useAuthStore()
  const userRole = auth.user?.userRole
  const columns = useColumns(userRole)
  const { data: holidays = [], isLoading } = useQuery({
    queryKey: ['Holiday'],
    queryFn: async () => {
      const res = await http.get('/Holiday')
      return res?.data || []
    },
  })

  return (
    <HolidayProvider>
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
            <h2 className='text-2xl font-bold tracking-tight'>Holiday List</h2>
            <p className='text-muted-foreground'>
              Manage and view holidays here.
            </p>
          </div>
          <HolidayPrimaryButtons />
        </div>

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <p className='text-sm text-muted-foreground'>Loading holidays...</p>
            </div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={holidays}
          />
        )}
      </Main>

      <HolidayDialogs />
    </HolidayProvider>
  )
}

