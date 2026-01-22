import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2 } from 'lucide-react'

export type LeaveBalance = {
  id: number
  userId: number
  userName?: string
  name: string
  description: string
  totalDays: number
  usedDays: number
  availableDay: number
}

export const useColumns = (
  onEdit: (leaveBalance: LeaveBalance) => void,
  onDelete: (id: number) => void
): ColumnDef<LeaveBalance>[] => {
  return [
    {
      accessorKey: 'id',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='ID' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('id')}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Name' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('name')}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'userName',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='User Name' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('userName') || '-'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'description',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Description' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate text-muted-foreground max-w-[300px]'>
            {row.getValue('description') || '-'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'totalDays',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Total Days' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('totalDays')}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'usedDays',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Used Days' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('usedDays')}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'availableDay',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Available Days' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('availableDay')}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className='flex items-center gap-2'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onEdit(row.original)}
          >
            <Pencil className='h-4 w-4' />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onDelete(row.original.id)}
            className='text-destructive hover:text-destructive'
          >
            <Trash2 className='h-4 w-4' />
          </Button>
        </div>
      ),
    },
  ]
}

