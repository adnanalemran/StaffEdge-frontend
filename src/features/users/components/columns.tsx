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
      const imagePath = row.getValue('image');
    //   const imageUrl = `${ImageUrl}${imagePath}`;
      return (
        <div className='flex space-x-2 items-center'>
          <img
            // src={imageUrl}
            alt="Image"
            className='w-16 h-16 object-cover rounded'
          />
        </div>
      );
    },
  },

  {
    accessorKey: 'employmentType',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Employment Type' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('employmentType') || 'Not set'}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'userRole',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='User Role' />
    ),
    cell: ({ row }) => {
      return (
        <div className='flex space-x-2'>
          <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem]'>
            {row.getValue('userRole') || 'Not set'}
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
