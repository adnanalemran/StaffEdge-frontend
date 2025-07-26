import React from 'react';

// Create a simple Loader component if it doesn't exist
const Loader = ({ width = 'w-44', height = 'h-40' }: { width?: string, height?: string }) => (
  <div className={`${width} ${height} flex items-center justify-center`}>
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

// No Data Icon component
const InboxIcon = ({ size = 24 }: { size?: number }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <polyline points="22,12 16,12 14,15 10,15 8,12 2,12"></polyline>
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
  </svg>
);

// Table component
export interface Column<T = Record<string, unknown>> {
  title: string;
  dataIndex: keyof T;
  render?: (row: T) => React.ReactElement;
}

export interface Props<T = Record<string, unknown>> extends React.HTMLAttributes<HTMLDivElement> {
  data: T[];
  columns: Column<T>[];
  isSerially?: boolean;
  isLoading?: boolean;
}

const Tables = <T extends Record<string, unknown> = Record<string, unknown>>({ 
  data, 
  columns, 
  isSerially = false, 
  isLoading = false, 
  ...props 
}: Props<T>) => {
  return (
    <div className="rounded-sm border border-stroke bg-white dark:border-strokedark dark:bg-boxdark">
      <div
        className="overflow-x-auto rounded-t-md"
        {...props}
        style={{
          scrollbarWidth: 'thin',
        }}
      >
        <table className="w-full table-auto">
          <thead>
            <tr className="border-b-[1px] border-neutral-100">
              {isSerially && (
                <th className="min-w-[80px] py-4 px-4 font-medium text-black dark:text-white xl:pl-11">
                  <h5 className="font-medium whitespace-nowrap">
                    #
                  </h5>
                </th>
              )}
              {columns.map((column, index) => (
                <th key={index} className="min-w-[220px] py-4 px-4 font-medium text-black dark:text-white xl:pl-11">
                  <h5 className="font-medium whitespace-nowrap">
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
                  className="py-4"
                >
                  <div className="flex gap-2 items-center justify-center flex-col text-slate-600">
                    <InboxIcon size={24} />
                    <span>No Data Found</span>
                  </div>
                </td>
              </tr>
            )}
            {isLoading && (
              <tr>
                <td
                  colSpan={columns.length + (isSerially ? 1 : 0)}
                  className="py-4"
                >
                  <div className="flex gap-2 items-center justify-center flex-col text-slate-600">
                    <Loader width={'w-44'} height={'h-40'} />
                  </div>
                </td>
              </tr>
            )}
            {!isLoading &&
              data.length > 0 &&
              data.map((row, rowIndex) => {
                const isLastIndex = rowIndex === data.length - 1;

                return (
                  <tr
                    className={`${isLastIndex
                      ? 'border-b-none border-t-neutral-200 dark:border-t-neutral-700'
                      : 'border-b-1 border-neutral-200 dark:border-neutral-700'
                      }`}
                    key={rowIndex}
                  >
                    {isSerially && (
                      <td className="py-4 px-4 font-medium text-black dark:text-white xl:pl-11">
                        <span className="font-medium whitespace-nowrap">
                          {rowIndex + 1}
                        </span>
                      </td>
                    )}
                    {columns.map((column, index) => (
                      <td
                        key={index}
                        className="py-4 px-4 font-medium text-black dark:text-white xl:pl-11"
                      >
                        <div className="font-medium whitespace-nowrap">
                          {column.render ? (
                            column.render(row)
                          ) : (
                            <span>{String(row[column.dataIndex] || '')}</span>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      <div className="py-2"></div>
    </div>
  );
};

export default Tables;
