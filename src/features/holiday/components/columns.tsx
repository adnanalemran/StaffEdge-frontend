import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { Switch } from "@/components/ui/switch"
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { format } from 'date-fns'

export type Holiday = {
  id: number
  name: string
  isActive: boolean
  date: string
  description: string
}

export const useColumns = (userRole?: number): ColumnDef<Holiday>[] => {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (id: number) => {
      return await http.put(`/Holiday/toggle/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Holiday"] })
      toast.success("Holiday status updated successfully")
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || "Failed to update holiday status")
    }
  })

  const handleToggle = (id: number) => {
    mutation.mutate(id)
  }

  // Assuming Role.Employee = 2 based on existing usage
  const isEmployee = userRole === 2

  const baseColumns: ColumnDef<Holiday>[] = [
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
      accessorKey: 'date',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Date' />
      ),
      cell: ({ row }) => {
        const date = row.getValue('date') as string
        return (
          <div className='flex space-x-2'>
            <span className='truncate font-medium'>
              {date ? format(new Date(date), 'MMM dd, yyyy') : '-'}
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
      cell: ({ row }) => (
        <div className='flex space-x-2'>
          <span className='truncate text-muted-foreground max-w-[300px]'>
            {row.getValue('description') || '-'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'isActive',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Active Status' />
      ),
      cell: ({ row }) => (
        <span className='font-medium'>
          {row.getValue('isActive') ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ]

  // Non-employees can toggle active status; employees see read-only data
  if (!isEmployee) {
    baseColumns.push({
      accessorKey: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <Switch
          checked={row.getValue('isActive')}
          onCheckedChange={() => handleToggle(row.getValue('id'))}
        />
      ),
    })
  }

  return baseColumns
}

