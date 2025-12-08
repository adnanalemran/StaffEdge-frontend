import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

export function WorkSheet() {
  return (
    <>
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
            <h2 className='text-2xl font-bold tracking-tight'>Work Sheet</h2>
            <p className='text-muted-foreground'>
              Track and manage your work entries here.
            </p>
          </div>
        </div>
        <div className='flex flex-1 items-center justify-center rounded-lg border border-dashed'>
          <div className='flex flex-col items-center gap-2 text-center'>
            <p className='text-sm text-muted-foreground'>
              Work sheet content will be displayed here
            </p>
          </div>
        </div>
      </Main>
    </>
  )
}

