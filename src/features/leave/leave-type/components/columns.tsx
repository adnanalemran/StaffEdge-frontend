import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2 } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'

export type LeaveType = {
  id: number
  name: string
  description: string
  isPaid: boolean
  maxDays: number | null
}

export const useColumns = (
  onEdit: (leaveType: LeaveType) => void,
  onDelete: (id: number) => void
): ColumnDef<LeaveType>[] => {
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
      accessorKey: 'isPaid',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Paid Leave' />
      ),
      cell: ({ row }) => (
        <span className='font-medium'>
          {row.getValue('isPaid') ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      accessorKey: 'maxDays',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Max Days' />
      ),
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate font-medium'>
            {row.getValue('maxDays') ?? 'Unlimited'}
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

