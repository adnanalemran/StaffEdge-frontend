import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { Button } from '@/components/ui/button'
import { Check, X, Eye, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type LeaveRequest = {
  id: number
  employeeId: number
  employeeName: string
  leaveBalanceId: number
  leaveBalanceName: string
  startDate: string
  endDate: string
  days: number
  status: 'Pending' | 'Approved' | 'Rejected'
  reason: string
  description?: string
  appliedDate: string
  denialReason?: string
}

export const useColumns = (
  onApprove: (id: number) => void,
  onDeny: (id: number) => void,
  onCancel: (id: number) => void,
  onView: (leave: LeaveRequest) => void,
  userRole: number,
  userId: number | undefined
): ColumnDef<LeaveRequest>[] => {
  return [
    {
      accessorKey: 'employeeName',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Employee Name' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('employeeName')}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'leaveBalanceName',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Leave Balance' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('leaveBalanceName')}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'startDate',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Start Date' />
      ),
      cell: ({ row }) => {
        const date = row.getValue('startDate') as string
        return (
          <span className='font-medium'>
            {date ? format(new Date(date), 'MMM dd, yyyy') : '-'}
          </span>
        )
      },
    },
    {
      accessorKey: 'endDate',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='End Date' />
      ),
      cell: ({ row }) => {
        const date = row.getValue('endDate') as string
        return (
          <span className='font-medium'>
            {date ? format(new Date(date), 'MMM dd, yyyy') : '-'}
          </span>
        )
      },
    },
    {
      accessorKey: 'days',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Days' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>{row.getValue('days')}</span>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Status' />
      ),
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        const statusConfig = {
          Pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' },
          Approved: { label: 'Approved', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
          Rejected: { label: 'Rejected', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' },
        }
        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.Pending
        return (
          <Badge className={cn('font-medium', config.className)}>
            {config.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'reason',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Reason' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate text-muted-foreground max-w-[200px]'>
            {row.getValue('reason') || '-'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'appliedDate',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Applied Date' />
      ),
      cell: ({ row }) => {
        const date = row.getValue('appliedDate') as string
        return (
          <span className='font-medium'>
            {date ? format(new Date(date), 'MMM dd, yyyy') : '-'}
          </span>
        )
      },
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const leave = row.original
        const isPending = leave.status === 'Pending'
        const isAdmin = userRole === 1 // Role.Admin = 1
        const isEmployee = userRole === 2 // Role.Employee = 2
        const isOwnLeave = leave.employeeId === userId

        return (
          <div className='flex items-center gap-2'>
            {/* Admin: Show Approve/Deny for pending leaves */}
            {isAdmin && isPending && (
              <>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => onApprove(leave.id)}
                  className='text-green-600 hover:text-green-800'
                  title='Approve'
                >
                  <Check className='h-4 w-4' />
                </Button>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => onDeny(leave.id)}
                  className='text-red-600 hover:text-red-800'
                  title='Deny'
                >
                  <X className='h-4 w-4' />
                </Button>
              </>
            )}
            
            {/* Employee: Show Cancel for own pending leaves */}
            {isEmployee && isPending && isOwnLeave && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onCancel(leave.id)}
                className='text-orange-600 hover:text-orange-800'
                title='Cancel Request'
              >
                <XCircle className='h-4 w-4' />
              </Button>
            )}
            
            {/* View button for all */}
            <Button
              variant='ghost'
              size='sm'
              onClick={() => onView(leave)}
              title='View Details'
            >
              <Eye className='h-4 w-4' />
            </Button>
          </div>
        )
      },
    },
  ]
}

