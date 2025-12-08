import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { DocumentsDialogs } from './components/documents-dialogs'
import { DocumentsPrimaryButtons } from './components/documents-primary-buttons'
import { DocumentsProvider } from './components/documents-provider'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { DataTable } from '@/components/reused/table/data-table'
import { columns } from './components/columns'

export function Documents() {
  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      try {
        const res = await http.get('/Document')
        return res?.data || []
      } catch {
        return []
      }
    },
  })

  return (
    <DocumentsProvider>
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
            <h2 className='text-2xl font-bold tracking-tight'>Documents</h2>
            <p className='text-muted-foreground'>
              Manage employee documents and files.
            </p>
          </div>
          <DocumentsPrimaryButtons />
        </div>
        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <p className='text-sm text-muted-foreground'>Loading documents...</p>
          </div>
        ) : (
          <DataTable data={documents} columns={columns} />
        )}
      </Main>

      <DocumentsDialogs />
    </DocumentsProvider>
  )
}

