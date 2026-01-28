import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { DepartmentsDialogs } from './components/departments-dialogs'
import { DepartmentsPrimaryButtons } from './components/departments-primary-buttons'
import { DepartmentsProvider } from './components/departments-provider'
import { DataTable } from '@/components/reused/table/data-table'
import { columns } from './components/columns'
import { useDepartments } from '../../hooks/useDepartments'

export function Departments() {
  const { data: departments = [], isLoading } = useDepartments()

  return (
    <DepartmentsProvider>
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
            <h2 className='text-2xl font-bold tracking-tight'>Departments</h2>
            <p className='text-muted-foreground'>
              Manage organizational departments and their managers.
            </p>
          </div>
          <DepartmentsPrimaryButtons />
        </div>
        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <p className='text-sm text-muted-foreground'>Loading departments...</p>
          </div>
        ) : (
          <DataTable data={departments} columns={columns} />
        )}
      </Main>

      <DepartmentsDialogs />
    </DepartmentsProvider>
  )
}

