import { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Calendar, Clock, FileText, User } from 'lucide-react'
import { format } from 'date-fns'
import { Timesheet, categoryDisplayMap } from '../types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { DataTableRowActions } from './data-table-row-actions'

export const columns: ColumnDef<Timesheet>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
        className='translate-y-[2px]'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
        className='translate-y-[2px]'
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'date',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Date' />
    ),
    cell: ({ row }) => {
      const date = new Date(row.getValue('date'))
      return (
        <div className='flex items-center gap-2'>
          <Calendar className='h-4 w-4 text-muted-foreground' />
          <span className='font-medium'>{format(date, 'MMM dd, yyyy')}</span>
        </div>
      )
    },
    sortingFn: 'datetime',
  },
  {
    accessorKey: 'workingHours',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Hours' />
    ),
    cell: ({ row }) => {
      const hours = row.getValue('workingHours') as number
      return (
        <div className='flex items-center gap-2'>
          <Clock className='h-4 w-4 text-muted-foreground' />
          <span className='font-medium'>{hours}h</span>
        </div>
      )
    },
  },
  {
    accessorKey: 'category',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Category' />
    ),
    cell: ({ row }) => {
      const category = row.getValue('category') as number
      const categoryName = categoryDisplayMap[category as keyof typeof categoryDisplayMap] || 'Unknown'
      
      const variants = {
        Present: 'default',
        Absent: 'destructive',
        Leave: 'secondary'
      } as const

      return (
        <Badge variant={variants[categoryName as keyof typeof variants] || 'default'}>
          {categoryName}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: 'task',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Task' />
    ),
    cell: ({ row }) => {
      const task = row.getValue('task') as string
      const comment = row.original.comment
      
      return (
        <div className='max-w-xs'>
          <div className='flex items-center gap-2'>
            <FileText className='h-4 w-4 text-muted-foreground' />
            <div className='truncate font-medium' title={task}>
              {task}
            </div>
          </div>
          {comment && (
            <div className='text-sm text-muted-foreground truncate mt-1' title={comment}>
              {comment}
            </div>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: 'user',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Employee' />
    ),
    cell: ({ row }) => {
      const user = row.original.user
      return (
        <div className='flex items-center gap-2'>
          <User className='h-4 w-4 text-muted-foreground' />
          <span className='font-medium'>{user?.name || 'Unknown'}</span>
        </div>
      )
    },
    enableSorting: false,
  },
  {
    id: 'actions',
    cell: ({ row }) => <DataTableRowActions row={row} />,
  },
] 