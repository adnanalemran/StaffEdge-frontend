import { ColumnDef } from '@tanstack/react-table'

import { DataTableColumnHeader } from '@/components/reused/table/data-table-column-header'
import { DataTableRowActions } from './data-table-row-actions'
// import { ImageUrl } from '@/utils/ImageUrl';


export type Service = {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phoneNumber: string;
  status: "active" | "inactive" | "invited" | "suspended";
  role: "superadmin" | "admin" | "cashier" | "manager";
  createdAt: Date;
  updatedAt: Date;
};

export const columns: ColumnDef<Service>[] = [

  {
    accessorKey: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Name' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('name')}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'image',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Image' />
    ),
    cell: ({ row }) => {
      const imagePath = row.getValue('image') as string | undefined
      return (
        <div className='flex items-center space-x-2'>
          {imagePath ? (
            <img
              src={imagePath}
              alt='User'
              className='h-16 w-16 rounded object-cover'
            />
          ) : (
            <div className='flex h-16 w-16 items-center justify-center rounded bg-muted text-xs text-muted-foreground'>
              N/A
            </div>
          )}
        </div>
      )
    },
  },

  {
    accessorKey: 'userRoleName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='User Role' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('userRoleName') || 'Not set'}
          </span>
        </div>
      );
    },
  }, 
  
  {
    accessorKey: 'departmentName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Department Name' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('departmentName') || 'Not set'}
          </span>
        </div>
      );
    },
  },
  
  {
    accessorKey: 'isActive',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Active Status' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('isActive') ? 'Active' : 'Inactive'}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'Option',
    cell: ({ row }) => <DataTableRowActions row={row} />,
  },
];
