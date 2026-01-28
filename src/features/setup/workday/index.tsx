import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { useColumns } from './components/columns';
import { DataTable } from '@/components/reused/table/data-table'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'

import http from '@/utils/BaseURL'
import { useQuery } from '@tanstack/react-query'

const WorkDay = () => {
  const columns = useColumns()
  const { data: workDay = [] } = useQuery({
    queryKey: ['WorkDay'],
    queryFn: async () => {
      const res = await http.get('/WorkDay')
      return res?.data
    },
  })
  return (
    <div>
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
            <h2 className='text-2xl font-bold tracking-tight'>WorkDay List</h2>
            <p className='text-muted-foreground'>
              Manage work days here.
            </p>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={workDay ||[]}
        />
      </Main>
    </div>
  )
}

export default WorkDay

