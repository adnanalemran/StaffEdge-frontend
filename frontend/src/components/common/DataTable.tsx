import React, { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { LuInbox, LuChevronLeft, LuChevronRight, LuChevronsLeft, LuChevronsRight, LuSearch, LuX } from 'react-icons/lu';
import Loader from './Loader';
import Input from '../form/input/InputField';
import Select from './Select';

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
  // Pagination props
  pagination?: boolean;
  pageSize?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  showPaginationInfo?: boolean;
  // Search props
  searchable?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchableColumns?: string[];
  showSearchBar?: boolean;
}

const DataTable = <T extends object>({
  columns,
  data,
  loading = false,
  emptyMessage = "No data available",
  showSerialNumber = false,
  className = "",
  // Pagination props with defaults
  pagination = false,
  pageSize = 10,
  currentPage = 1,
  onPageChange,
  onPageSizeChange,
  showPaginationInfo = true,
  // Search props with defaults
  searchable = false,
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearchChange,
  searchableColumns = [],
  showSearchBar = true
}: TablesProps<T>) => {
  // Internal pagination state if not controlled externally
  const [internalCurrentPage, setInternalCurrentPage] = useState(currentPage);
  const [internalPageSize, setInternalPageSize] = useState(pageSize);

  // Internal search state if not controlled externally
  const [internalSearchValue, setInternalSearchValue] = useState(searchValue);

  // Use internal state if external handlers not provided
  const currentPageValue = onPageChange ? currentPage : internalCurrentPage;
  const currentPageSize = onPageSizeChange ? pageSize : internalPageSize;
  const currentSearchValue = onSearchChange ? searchValue : internalSearchValue;

  // Filter data based on search
  const filteredData = useMemo(() => {
    if (!searchable || !currentSearchValue.trim()) {
      return data;
    }

    const searchTerm = currentSearchValue.toLowerCase();
    const columnsToSearch = searchableColumns.length > 0
      ? searchableColumns
      : columns.map(col => col.key);

    return data.filter((row) => {
      return columnsToSearch.some((columnKey) => {
        const value = (row as Record<string, unknown>)[columnKey];
        if (value == null) return false;
        return String(value).toLowerCase().includes(searchTerm);
      });
    });
  }, [data, currentSearchValue, searchable, searchableColumns, columns]);

  // Generate dynamic page size options based on data length
  const generatePageSizeOptions = useMemo(() => {
    const dataLength = filteredData.length;
    const baseOptions = [5, 10, 25, 50, 100];

    if (dataLength <= 5) {
      return [dataLength]; // Only show the actual data length if it's 5 or less
    }

    // Filter options that make sense for the current data length
    const relevantOptions = baseOptions.filter(option => option <= dataLength * 2);

    // Always include an option that shows all data if reasonable (up to 100)
    if (dataLength <= 100 && !relevantOptions.includes(dataLength)) {
      relevantOptions.push(dataLength);
    }

    // Ensure current page size is included if it's reasonable
    if (currentPageSize <= dataLength && !relevantOptions.includes(currentPageSize)) {
      relevantOptions.push(currentPageSize);
    }

    // Sort and ensure we have at least 2-3 meaningful options
    const sortedOptions = [...new Set(relevantOptions)].sort((a, b) => a - b);

    // If we don't have enough options, add some based on data length
    if (sortedOptions.length < 2 && dataLength > 5) {
      const halfLength = Math.ceil(dataLength / 2);
      if (halfLength >= 5 && !sortedOptions.includes(halfLength)) {
        sortedOptions.splice(-1, 0, halfLength);
      }
    }

    return sortedOptions.length > 0 ? sortedOptions : [10]; // Fallback
  }, [filteredData.length, currentPageSize]);

  // Calculate pagination values using filtered data
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / currentPageSize);
  const startIndex = (currentPageValue - 1) * currentPageSize;
  const endIndex = Math.min(startIndex + currentPageSize, totalItems);

  // Get current page data from filtered data
  const paginatedData = pagination ? filteredData.slice(startIndex, endIndex) : filteredData;

  // Update internal state when props change
  useEffect(() => {
    setInternalCurrentPage(currentPage);
  }, [currentPage]);

  useEffect(() => {
    setInternalPageSize(pageSize);
  }, [pageSize]);

  useEffect(() => {
    setInternalSearchValue(searchValue);
  }, [searchValue]);

  // Reset to first page when search changes
  useEffect(() => {
    if (searchable && currentSearchValue) {
      if (onPageChange) {
        onPageChange(1);
      } else {
        setInternalCurrentPage(1);
      }
    }
  }, [currentSearchValue, searchable, onPageChange]);

  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (onPageChange) {
      onPageChange(newPage);
    } else {
      setInternalCurrentPage(newPage);
    }
  };

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    if (onPageSizeChange) {
      onPageSizeChange(newPageSize);
    } else {
      setInternalPageSize(newPageSize);
      setInternalCurrentPage(1); // Reset to first page when page size changes
    }
  };

  // Handle search change
  const handleSearchChange = (newSearchValue: string) => {
    if (onSearchChange) {
      onSearchChange(newSearchValue);
    } else {
      setInternalSearchValue(newSearchValue);
    }
  };
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader width="40" height="40" />
      </div>
    );
  }

  return (
    <div className={`border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden ${className}`}>
      {/* Search Bar */}
      {searchable && showSearchBar && (
        <div className="ml-4 my-4">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LuSearch className="h-5 w-5 text-gray-400" />
            </div>
            <Input
              placeholder={searchPlaceholder}
              value={currentSearchValue}
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              onChange={(e) => handleSearchChange(e.target.value)}
            />

            {currentSearchValue && (
              <button
                onClick={() => handleSearchChange("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <LuX className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
          {searchable && currentSearchValue && (
            <p className="mt-2 text-sm text-gray-600">
              Found {totalItems} result{totalItems !== 1 ? 's' : ''} for "{currentSearchValue}"
            </p>
          )}
        </div>
      )}

      {/* Empty State */}
      {(!filteredData || filteredData.length === 0) && !loading && (
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <LuInbox className="w-16 h-16 mb-4 text-gray-300" />
          <p className="text-lg font-medium">
            {searchable && currentSearchValue
              ? `No results found for "${currentSearchValue}"`
              : emptyMessage
            }
          </p>
          {searchable && currentSearchValue && (
            <button
              onClick={() => handleSearchChange("")}
              className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Table */}
      {filteredData && filteredData.length > 0 && (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full   ">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {showSerialNumber && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                      #
                    </th>
                  )}
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className={`px-6 py-3   text-sm font-medium dark:text-gray-100 uppercase tracking-wider text-center  `}
                    >
                      {typeof column.header === 'string' ? column.header : column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className=" divide-y divide-gray-200 dark:divide-gray-800 text-gray-900 dark:text-gray-200">
                {paginatedData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200">
                    {showSerialNumber && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                        {pagination ? startIndex + index + 1 : index + 1}
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className="px-6 py-4 whitespace-nowrap    "
                      >
                        <div className='flex justify-center'>
                          {column.render
                            ? column.render((row as Record<string, unknown>)[column.key], row)
                            : String((row as Record<string, unknown>)[column.key] ?? '')
                          } </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pagination && totalItems > 0 && (
            <div className=" px-4 py-3 border-t border-gray-200 sm:px-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Pagination Info */}
                {showPaginationInfo && (
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-700">
                      Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                      <span className="font-medium">{endIndex}</span> of{' '}
                      <span className="font-medium">{totalItems}</span> results
                    </div>

                    {/* Page Size Selector */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-700">Show:</span>
                      <Select
                        label=""
                        options={generatePageSizeOptions.map(size => ({
                          value: size.toString(),
                          label: `${size} items per page`
                        }))}
                        value={currentPageSize.toString()}
                        onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                        className="min-w-[160px] text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex items-center gap-2">
                  {/* First Page */}
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={currentPageValue === 1}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <LuChevronsLeft className="w-4 h-4" />
                  </button>

                  {/* Previous Page */}
                  <button
                    onClick={() => handlePageChange(currentPageValue - 1)}
                    disabled={currentPageValue === 1}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <LuChevronLeft className="w-4 h-4" />
                  </button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNumber;
                      if (totalPages <= 5) {
                        pageNumber = i + 1;
                      } else if (currentPageValue <= 3) {
                        pageNumber = i + 1;
                      } else if (currentPageValue >= totalPages - 2) {
                        pageNumber = totalPages - 4 + i;
                      } else {
                        pageNumber = currentPageValue - 2 + i;
                      }

                      return (
                        <button
                          key={pageNumber}
                          onClick={() => handlePageChange(pageNumber)}
                          className={`px-3 py-1 text-sm rounded-md ${currentPageValue === pageNumber
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}
                  </div>

                  {/* Next Page */}
                  <button
                    onClick={() => handlePageChange(currentPageValue + 1)}
                    disabled={currentPageValue === totalPages}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <LuChevronRight className="w-4 h-4" />
                  </button>

                  {/* Last Page */}
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPageValue === totalPages}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <LuChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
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
  className: PropTypes.string,
  // Pagination PropTypes
  pagination: PropTypes.bool,
  pageSize: PropTypes.number,
  currentPage: PropTypes.number,
  onPageChange: PropTypes.func,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  onPageSizeChange: PropTypes.func,
  showPaginationInfo: PropTypes.bool,
  // Search PropTypes
  searchable: PropTypes.bool,
  searchPlaceholder: PropTypes.string,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  searchableColumns: PropTypes.arrayOf(PropTypes.string),
  showSearchBar: PropTypes.bool
};

export default DataTable;
