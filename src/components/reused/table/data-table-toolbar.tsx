import { Cross2Icon } from '@radix-ui/react-icons'
import { Table } from '@tanstack/react-table'

import { Button } from '@/components/custom/button'
import { Input } from '@/components/ui/input'
import { DataTableViewOptions } from './data-table-view-options'
 



interface DataTableToolbarProps<TData> {
  table: Table<TData>
  searchColumn?: string
}

export function DataTableToolbar<TData>({
  table,
  searchColumn,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0

  // Determine which column to use for search
  let searchColumnName = searchColumn
  
  if (!searchColumnName) {
    // Try to find a suitable column in order: name, title, or first visible column
    if (table.getColumn('name')) {
      searchColumnName = 'name'
    } else if (table.getColumn('title')) {
      searchColumnName = 'title'
    } else {
      // Get first visible column that's not select/actions
      const firstColumn = table.getAllColumns().find(
        col => col.getCanFilter() && col.id !== 'select' && col.id !== 'actions'
      )
      searchColumnName = firstColumn?.id
    }
  }

  const searchColumnObj = searchColumnName ? table.getColumn(searchColumnName) : null

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
        {searchColumnObj && (
          <Input
            placeholder='Search...'
            value={(searchColumnObj.getFilterValue() as string) ?? ''}
            onChange={(event) =>
              searchColumnObj.setFilterValue(event.target.value)
            }
            className='h-8 w-[150px] lg:w-[250px]'
          />
        )}

        {isFiltered && (
          <Button
            variant='ghost'
            onClick={() => table.resetColumnFilters()}
            className='h-8 px-2 lg:px-3'
          >
            Reset
            <Cross2Icon className='ml-2 h-4 w-4' />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  )
}
