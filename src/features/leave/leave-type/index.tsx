import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { DataTable } from '@/components/reused/table/data-table'

const LeaveType = () => {
  return (
    <div>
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
            <h2 className='text-2xl font-bold tracking-tight'>Leave Type</h2>
            <p className='text-muted-foreground'>
              Manage leave types here.
            </p>
          </div>
        </div>

        <DataTable
          columns={[
            {
              accessorKey: 'name',
              header: 'Name',
            },
            {
              accessorKey: 'description',
              header: 'Description',
            },
            {
              accessorKey: 'isPaid',
              header: 'Paid Leave',
              cell: ({ row }) => (
                <span>{row.original.isPaid ? 'Yes' : 'No'}</span>
              ),
            },
            {
              accessorKey: 'maxDays',
              header: 'Max Days',
            },
            {
              accessorKey: 'actions',
              header: 'Actions',
              cell: ({ row }) => (
                <button
                  onClick={() => {
                    console.log('Edit leave type', row.original.name)
                  }}
                  className='text-sm text-blue-600 hover:text-blue-800'
                >
                  Edit
                </button>
              ),
            },
          ]}
          data={[
            {
              name: 'Annual Leave',
              description: 'Annual vacation leave',
              isPaid: true,
              maxDays: 20,
            },
            {
              name: 'Sick Leave',
              description: 'Medical leave',
              isPaid: true,
              maxDays: 10,
            },
            {
              name: 'Personal Leave',
              description: 'Personal time off',
              isPaid: true,
              maxDays: 5,
            },
            {
              name: 'Emergency Leave',
              description: 'Emergency situations',
              isPaid: true,
              maxDays: 3,
            },
            {
              name: 'Unpaid Leave',
              description: 'Leave without pay',
              isPaid: false,
              maxDays: null,
            },
          ]}
        />
      </Main>
    </div>
  )
}

export default LeaveType


