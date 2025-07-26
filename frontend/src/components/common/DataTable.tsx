import React from 'react';
import PropTypes from 'prop-types';
import { LuInbox } from 'react-icons/lu';
import Loader from './Loader';

// Define interfaces for TypeScript
interface Column<T = object> {
  key: string;
  header: string | React.ReactNode;
  render?: (value: unknown, row: T) => React.ReactNode;
}

interface TablesProps<T = object> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  showSerialNumber?: boolean;
  className?: string;
}

const DataTable = <T extends object>({
  columns,
  data,
  loading = false,
  emptyMessage = "No data available",
  showSerialNumber = false,
  className = ""
}: TablesProps<T>) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader width="40" height="40" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <LuInbox className="w-16 h-16 mb-4 text-gray-300" />
        <p className="text-lg font-medium">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
        <thead className="bg-gray-50">
          <tr>
            {showSerialNumber && (
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                #
              </th>
            )}
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {typeof column.header === 'string' ? column.header : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row, index) => (
            <tr key={index} className="hover:bg-gray-50 transition-colors duration-200">
              {showSerialNumber && (
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {index + 1}
                </td>
              )}
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                >
                  {column.render 
                    ? column.render((row as Record<string, unknown>)[column.key], row)
                    : String((row as Record<string, unknown>)[column.key] ?? '')
                  }
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// PropTypes validation
DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      header: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
      render: PropTypes.func
    })
  ).isRequired,
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  emptyMessage: PropTypes.string,
  showSerialNumber: PropTypes.bool,
  className: PropTypes.string
};

export default DataTable;
