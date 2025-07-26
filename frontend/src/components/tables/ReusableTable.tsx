/* eslint-disable prefer-const */
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";

export interface TableDataItem {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

interface Column {
  id: string;
  title: string;
  accessor?: string;
}

import { ReactNode } from "react";

export interface TableAction {
  label: ReactNode;
  onClick: (row: TableDataItem) => void;
  className?: string;
  show?: (row: TableDataItem) => boolean;
  icon?: ReactNode;
}

interface ReusableTableProps {
  columns: Column[];
  data: TableDataItem[];
  actions?: TableAction[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getNestedValue(item: any, accessor: string) {
  const keys = accessor.split("?").join("").split(".");
  let value = item;
  for (let key of keys) {
    if (value && value[key] !== undefined) {
      value = value[key];
    } else {
      return null;
    }
  }
  return value || "N/A";
}

export default function ReusableTable({ columns = [], data = [], actions }: ReusableTableProps) {

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };
if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-4 text-gray-500 dark:text-gray-400">
        No data available
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
            <TableRow>
              <TableCell
                isHeader
                className="px-5 py-3 font-medium text-gray-500 text-theme-xs dark:text-gray-400 text-center"
              >
                SL
              </TableCell>
              {columns?.map((column) => (
                <TableCell
                  key={column.id}
                  isHeader
                  className="px-5 py-3 font-medium text-gray-500 text-theme-xs dark:text-gray-400"
                >
                  {column.title}
                </TableCell>
              ))}
              {actions && (
                <TableCell
                  isHeader
                  className="px-5 py-3 font-medium text-gray-500 text-theme-xs dark:text-gray-400"
                >
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {paginatedData?.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell className="px-4 py-3 text-center text-gray-500 text-theme-sm dark:text-gray-400">
                  {(currentPage - 1) * rowsPerPage + index + 1}
                </TableCell>
                {columns?.map((column) => (
                  <TableCell
                    key={column.id}
                    className="px-4 py-3 text-center text-gray-500 text-theme-sm dark:text-gray-400"
                  >
                    {column.accessor ? (
                      getNestedValue(item, column.accessor)
                    ) : column.id === "image" ? (
                      <div className="flex items-center justify-center">
                        <img
                          width={40}
                          height={40}
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-full"
                        />
                      </div>
                    ) : (
                      item[column.id] || "N/A"
                    )}
                  </TableCell>
                ))}
                {actions && (
                  <TableCell className="px-5 py-4">
                    <div className="flex items-center gap-2 justify-center">
                      {actions?.map((action, i) => {
                        const isVisible =
                          typeof action.show === "function" ? action.show(item) : action.show ?? true;
                        if (!isVisible) return null;

                        return (
                          <button
                            key={i}
                            onClick={() => action.onClick(item)}
                            className={`${
                              action.className ||
                              "text-sm px-3 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition duration-200"
                            } flex items-center gap-1`}
                          >
                            {action.icon}
                            {action.label}
                          </button>
                        );
                      })}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {data?.length > 10 && (
        <div className="flex justify-between items-center p-4 border-t border-gray-200 dark:border-white/[0.05]">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={handleRowsPerPageChange}
              className="border  rounded px-2 py-1 text-sm"
            >
              <option value={10}>10</option>
              {data?.length > 10 && <option value={20}>20</option>}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded text-sm text-gray-600 disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded text-sm text-gray-600 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
