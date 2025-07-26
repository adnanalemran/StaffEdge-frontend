import PropTypes from 'prop-types';
import { LuInbox } from 'react-icons/lu';
import Loader from './Loader';
import React from 'react';

// Table component interface
interface Column {
  title: string;
  dataIndex: string;
  render?: (row: any) => React.ReactElement;
}

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  data: any[];
  columns: Column[];
  isSerially: boolean;
  isLoading: boolean;
  [x: string]: any;
}

const Tables = ({ data, columns, isSerially, isLoading, ...props }: Props) => {
  return (
    <div className="rounded-xl border border-gray-100 bg-white shadow-lg">
      <div
        className="overflow-x-auto rounded-t-xl"
        {...props}
        style={{
          scrollbarWidth: 'thin',
        }}
      >
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
              {isSerially && (
                <th className="min-w-[80px] py-4 px-6 font-semibold text-gray-600 text-left">
                  <h5 className="text-xs uppercase tracking-wider whitespace-nowrap">
                    #
                  </h5>
                </th>
              )}
              {columns.map((column, index) => (
                <th 
                  key={index}
                  className="min-w-[150px] py-4 px-6 font-semibold text-gray-600 text-left"
                >
                  <h5 className="text-xs uppercase tracking-wider whitespace-nowrap">
                    {column.title}
                  </h5>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {!isLoading && data.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (isSerially ? 1 : 0)}
                  className="py-16"
                >
                  <div className="flex gap-4 items-center justify-center flex-col text-gray-500">
                    <LuInbox size={48} className="text-gray-400" />
                    <div className="text-center">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Found</h3>
                      <p className="text-gray-500">There are no records to display at the moment.</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
            {isLoading && (
              <tr>
                <td
                  colSpan={columns.length + (isSerially ? 1 : 0)}
                  className="py-16"
                >
                  <div className="flex gap-2 items-center justify-center flex-col">
                    <Loader width={'w-44'} height={'h-40'} />
                  </div>
                </td>
              </tr>
            )}
            {!isLoading &&
              data.length > 0 &&
              data.map((row, rowIndex) => {
                const isEvenRow = rowIndex % 2 === 0;

                return (
                  <tr
                    className={`hover:bg-blue-50 transition-colors duration-150 ${
                      isEvenRow ? 'bg-white' : 'bg-gray-50'
                    }`}
                    key={rowIndex}
                  >
                    {isSerially && (
                      <td className="py-4 px-6 font-medium text-gray-900">
                        <span className="text-sm">{rowIndex + 1}</span>
                      </td>
                    )}
                    {columns.map((column, index) => (
                      <td
                        key={index}
                        className="py-4 px-6 font-medium"
                      >
                        {column.render ? (
                          column.render(row)
                        ) : (
                          <span className="text-sm text-gray-900">{row[column.dataIndex]}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Default props for table component
Tables.defaultProps = {
  data: [],
  columns: [],
  isSerially: false,
  isLoading: false,
};

// Type validation for table component
Tables.propTypes = {
  data: PropTypes.array.isRequired,
  columns: PropTypes.array.isRequired,
  isSerially: PropTypes.bool,
  isLoading: PropTypes.bool,
};

export default Tables;
