import React, { useState } from 'react';
import DataTable from './DataTable';

// Example usage of DataTable with pagination
const DataTableExample: React.FC = () => {
  // Sample data
  const sampleData = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: i % 3 === 0 ? 'Admin' : i % 2 === 0 ? 'User' : 'Moderator',
    createdAt: new Date(2024, i % 12, (i % 28) + 1).toISOString(),
  }));

  // Controlled pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Column configuration
  const columns = [
    {
      key: 'id',
      header: 'ID',
    },
    {
      key: 'name',
      header: 'Name',
      render: (value: unknown) => (
        <span className="font-medium text-gray-900">{String(value)}</span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (value: unknown) => (
        <span className="text-blue-600">{String(value)}</span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (value: unknown) => {
        const role = String(value);
        const colorClass = 
          role === 'Admin' ? 'bg-red-100 text-red-800' :
          role === 'User' ? 'bg-blue-100 text-blue-800' :
          'bg-green-100 text-green-800';
        
        return (
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClass}`}>
            {role}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'Created Date',
      render: (value: unknown) => (
        <span>{new Date(String(value)).toLocaleDateString()}</span>
      ),
    },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">DataTable with Pagination Examples</h1>
      
      {/* Example 1: Basic pagination with internal state */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Example 1: Basic Pagination (Internal State)</h2>
        <DataTable
          columns={columns}
          data={sampleData}
          pagination={true}
          pageSize={5}
          showSerialNumber={true}
          pageSizeOptions={[5, 10, 15]}
          className="mb-4"
        />
      </div>

      {/* Example 2: Controlled pagination */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Example 2: Controlled Pagination</h2>
        <div className="mb-4 flex gap-4 items-center">
          <span>Current Page: {currentPage}</span>
          <span>Page Size: {pageSize}</span>
        </div>
        <DataTable
          columns={columns}
          data={sampleData}
          pagination={true}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1); // Reset to first page
          }}
          showSerialNumber={true}
          pageSizeOptions={[10, 25, 50]}
          className="mb-4"
        />
      </div>

      {/* Example 3: Without pagination */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Example 3: Without Pagination</h2>
        <DataTable
          columns={columns}
          data={sampleData.slice(0, 10)} // Show only first 10 items
          pagination={false}
          showSerialNumber={true}
          className="mb-4"
        />
      </div>
    </div>
  );
};

export default DataTableExample;
