import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { Switch } from "@/components/ui/switch"
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'

export type Service = {
  id: number
  name: string
  isActive: boolean
}

export const getColumns = (): ColumnDef<Service>[] => {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (id: number) => {
      return await http.put(`/genders/status/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genders"] })
      toast.success("Gender status updated successfully")
    },
    onError: (error: any) => {
      toast.error(error.message)
    }
  })

  const handleToggle = (id: number) => {
    mutation.mutate(id)
  }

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

    {
      accessorKey: 'actions',
      header: "Actions",
      cell: ({ row }) => (
        <Switch
          checked={row.getValue('isActive')}
          onCheckedChange={() => handleToggle(row.getValue('id'))}
        />
      ),
    },
  ]
}
