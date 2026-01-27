 
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { HeaderActions } from '@/components/header-actions'
import { UsersDialogs } from './components/users-dialogs'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import { UsersProvider } from './components/users-provider'
import { DataTable } from '@/components/reused/table/data-table'
import { columns } from './components/columns'
import { useUsers } from './hooks/useUsers'

export function Users() {
  const { data: users = [], isLoading } = useUsers()
 

  return (
    <UsersProvider>
      <Header fixed>
        <HeaderActions />
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>User List</h2>
            <p className='text-muted-foreground'>
              Manage your users and their roles here.
            </p>
          </div>
          <UsersPrimaryButtons />
        </div>
        <DataTable data={users} columns={columns} isLoading={isLoading} />
      </Main>

      <UsersDialogs />
    </UsersProvider>
  )
}
