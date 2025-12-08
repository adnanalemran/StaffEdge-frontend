import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { HolidayProvider } from './components/holiday-provider'
import { HolidayPrimaryButtons } from './components/holiday-primary-buttons'
import { HolidayDialogs } from './components/holiday-dialogs'

export function Holiday() {
  return (
    <HolidayProvider>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Holiday</h2>
            <p className='text-muted-foreground'>
              Manage and view holidays here.
            </p>
          </div>
          <HolidayPrimaryButtons />
        </div>
        <div className='flex flex-1 items-center justify-center rounded-lg border border-dashed'>
          <div className='flex flex-col items-center gap-2 text-center'>
            <p className='text-sm text-muted-foreground'>
              Holiday content will be displayed here
            </p>
          </div>
        </div>
      </Main>

      <HolidayDialogs />
    </HolidayProvider>
  )
}

