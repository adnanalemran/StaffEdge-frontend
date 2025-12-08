import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { DataTableRowActions } from './data-table-row-actions'
import { Badge } from '@/components/ui/badge'
import { type Department } from '../types'

export const columns: ColumnDef<Department>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Department Name' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('name')}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'description',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Description' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate text-muted-foreground sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('description') || 'No description'}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'managerName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Manager' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('managerName') || 'Not assigned'}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'employeeCount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Employees' />
    ),
    cell: ({ row }) => {
      const count = row.getValue('employeeCount') as number | undefined
      return (
        <div className='flex space-x-2'>
          <span className='font-medium'>{count || 0}</span>
        </div>
      )
    },
  },
  {
    accessorKey: 'isActive',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const isActive = row.getValue('isActive') as boolean
      return (
        <Badge variant={isActive ? 'default' : 'secondary'}>
          {isActive ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'Option',
    cell: ({ row }) => <DataTableRowActions row={row} />,
  },
]

