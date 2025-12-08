import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { DataTableRowActions } from './data-table-row-actions'
import { Badge } from '@/components/ui/badge'
import { type Announcement } from '../types'
import { format } from 'date-fns'

export const columns: ColumnDef<Announcement>[] = [
  {
    accessorKey: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Title' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('title')}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'content',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Content' />
    ),
    cell: ({ row }) => {
      const content = row.getValue('content') as string
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate text-muted-foreground sm:max-w-72 md:max-w-[31rem]'>
            {content?.substring(0, 50)}...
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'priority',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Priority' />
    ),
    cell: ({ row }) => {
      const priority = row.getValue('priority') as string
      const variant =
        priority === 'high'
          ? 'destructive'
          : priority === 'medium'
            ? 'default'
            : 'secondary'
      return (
        <Badge variant={variant} className='capitalize'>
          {priority}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'targetAudience',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Audience' />
    ),
    cell: ({ row }) => {
      const audience = row.getValue('targetAudience') as string
      return (
        <Badge variant='outline' className='capitalize'>
          {audience || 'all'}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Created' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('createdAt') as string
      return date ? format(new Date(date), 'MMM dd, yyyy') : 'N/A'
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

