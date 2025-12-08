import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { DataTable } from '@/components/reused/table/data-table'
import { format } from 'date-fns'

function LeaveManage() {
  // Sample data - replace with actual API call
  const leaveData = [
    {
      id: '1',
      employeeName: 'John Doe',
      leaveType: 'Annual Leave',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-01-20'),
      days: 5,
      status: 'Approved',
      reason: 'Family vacation',
      appliedDate: new Date('2024-01-10'),
    },
    {
      id: '2',
      employeeName: 'Jane Smith',
      leaveType: 'Sick Leave',
      startDate: new Date('2024-01-18'),
      endDate: new Date('2024-01-19'),
      days: 2,
      status: 'Pending',
      reason: 'Medical appointment',
      appliedDate: new Date('2024-01-17'),
    },
    {
      id: '3',
      employeeName: 'Mike Johnson',
      leaveType: 'Personal Leave',
      startDate: new Date('2024-01-22'),
      endDate: new Date('2024-01-24'),
      days: 3,
      status: 'Rejected',
      reason: 'Personal matters',
      appliedDate: new Date('2024-01-20'),
    },
  ]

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
            <h2 className='text-2xl font-bold tracking-tight'>Leave Manage</h2>
            <p className='text-muted-foreground'>
              Manage and review leave requests here.
            </p>
          </div>
        </div>

        <DataTable
          columns={[
            {
              accessorKey: 'employeeName',
              header: 'Employee Name',
            },
            {
              accessorKey: 'leaveType',
              header: 'Leave Type',
            },
            {
              accessorKey: 'startDate',
              header: 'Start Date',
              cell: ({ row }) =>
                format(row.original.startDate, 'MMM d, yyyy'),
            },
            {
              accessorKey: 'endDate',
              header: 'End Date',
              cell: ({ row }) => format(row.original.endDate, 'MMM d, yyyy'),
            },
            {
              accessorKey: 'days',
              header: 'Days',
            },
            {
              accessorKey: 'status',
              header: 'Status',
              cell: ({ row }) => {
                const status = row.original.status
                const statusColors = {
                  Approved: 'text-green-600',
                  Pending: 'text-yellow-600',
                  Rejected: 'text-red-600',
                }
                return (
                  <span className={statusColors[status as keyof typeof statusColors]}>
                    {status}
                  </span>
                )
              },
            },
            {
              accessorKey: 'reason',
              header: 'Reason',
            },
            {
              accessorKey: 'appliedDate',
              header: 'Applied Date',
              cell: ({ row }) =>
                format(row.original.appliedDate, 'MMM d, yyyy'),
            },
            {
              accessorKey: 'actions',
              header: 'Actions',
              cell: ({ row }) => (
                <div className='flex gap-2'>
                  {row.original.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => {
                          console.log('Approve leave', row.original.id)
                        }}
                        className='text-sm text-green-600 hover:text-green-800'
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          console.log('Reject leave', row.original.id)
                        }}
                        className='text-sm text-red-600 hover:text-red-800'
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      console.log('View leave', row.original.id)
                    }}
                    className='text-sm text-blue-600 hover:text-blue-800'
                  >
                    View
                  </button>
                </div>
              ),
            },
          ]}
          data={leaveData}
        />
      </Main>
    </div>
  )
}

export { LeaveManage }
export default LeaveManage

