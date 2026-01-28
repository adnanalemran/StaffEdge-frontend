import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { LeaveProvider } from './components/leave-provider'
import { LeavePrimaryButtons } from './components/leave-primary-buttons'
import { LeaveDialogs } from './components/leave-dialogs'

export function Leave() {
  return (
    <LeaveProvider>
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
            <h2 className='text-2xl font-bold tracking-tight'>Leave</h2>
            <p className='text-muted-foreground'>
              Manage and request leave here.
            </p>
          </div>
          <LeavePrimaryButtons />
        </div>
        <div className='flex flex-1 items-center justify-center rounded-lg border border-dashed'>
          <div className='flex flex-col items-center gap-2 text-center'>
            <p className='text-sm text-muted-foreground'>
              Leave content will be displayed here
            </p>
          </div>
        </div>
      </Main>

      <LeaveDialogs />
    </LeaveProvider>
  )
}

