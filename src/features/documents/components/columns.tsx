import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { DataTableRowActions } from './data-table-row-actions'
import { Badge } from '@/components/ui/badge'
import { type Document } from '../types'
import { format } from 'date-fns'
import { File, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const columns: ColumnDef<Document>[] = [
  {
    accessorKey: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Title' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex items-center space-x-2'>
          <File className='h-4 w-4 text-muted-foreground' />
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('title')}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'fileName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='File Name' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate text-muted-foreground sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('fileName') || 'N/A'}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'employeeName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Employee' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('employeeName') || 'General'}
          </span>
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
      const category = row.getValue('category') as string
      return category ? (
        <Badge variant='outline' className='capitalize'>
          {category}
        </Badge>
      ) : (
        <span className='text-muted-foreground'>N/A</span>
      )
    },
  },
  {
    accessorKey: 'fileSize',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Size' />
    ),
    cell: ({ row }) => {
      const size = row.getValue('fileSize') as number | undefined
      if (!size) return <span className='text-muted-foreground'>N/A</span>
      const sizeInKB = (size / 1024).toFixed(2)
      const sizeInMB = (size / (1024 * 1024)).toFixed(2)
      return (
        <span className='text-sm'>
          {parseFloat(sizeInMB) >= 1 ? `${sizeInMB} MB` : `${sizeInKB} KB`}
        </span>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Uploaded' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('createdAt') as string
      return date ? format(new Date(date), 'MMM dd, yyyy') : 'N/A'
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const document = row.original
      return (
        <div className='flex items-center gap-2'>
          {document.fileUrl && (
            <Button
              variant='ghost'
              size='icon'
              onClick={() => window.open(document.fileUrl, '_blank')}
            >
              <Download className='h-4 w-4' />
            </Button>
          )}
          <DataTableRowActions row={row} />
        </div>
      )
    },
  },
]

