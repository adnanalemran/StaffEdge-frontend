import { useState } from 'react';
import Tables from './Tables';

// Example usage of the reusable Tables component

interface User extends Record<string, unknown> {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

const ExampleTableUsage = () => {
  const [isLoading, setIsLoading] = useState(false);
  
  // Sample data
  const userData: User[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
    { id: 3, name: 'Bob Wilson', email: 'bob@example.com', role: 'User', status: 'Inactive' },
  ];

  // Define table columns
  const columns = [
    {
      title: 'Name',
      dataIndex: 'name' as keyof User,
    },
    {
      title: 'Email',
      dataIndex: 'email' as keyof User,
    },
    {
      title: 'Role',
      dataIndex: 'role' as keyof User,
    },
    {
      title: 'Status',
      dataIndex: 'status' as keyof User,
      render: (row: User) => (
        <span 
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.status === 'Active' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      title: 'Actions',
      dataIndex: 'actions' as keyof User,
      render: (row: User) => (
        <div className="flex gap-2">
          <button 
            className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
            onClick={() => console.log('Edit', row.id)}
          >
            Edit
          </button>
          <button 
            className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
            onClick={() => console.log('Delete', row.id)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4 text-black dark:text-white">Example Table Usage</h2>
      
      <div className="mb-4">
        <button 
          className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/80"
          onClick={() => setIsLoading(!isLoading)}
        >
          Toggle Loading State
        </button>
      </div>

      {/* Basic table usage */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-2 text-black dark:text-white">Basic Table</h3>
        <Tables<User>
          data={userData}
          columns={columns}
          isLoading={isLoading}
        />
      </div>

      {/* Table with serial numbers */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-2 text-black dark:text-white">Table with Serial Numbers</h3>
        <Tables<User>
          data={userData}
          columns={columns}
          isSerially={true}
          isLoading={isLoading}
        />
      </div>

      {/* Empty state table */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-2 text-black dark:text-white">Empty State</h3>
        <Tables<User>
          data={[]}
          columns={columns}
          isLoading={false}
        />
      </div>
    </div>
  );
};

export default ExampleTableUsage;
