import React from 'react';
import { TimesheetData } from '../../services/timesheetService';

interface CategoryOption {
  value: number;
  name: string;
}

interface StatusOption {
  value: number;
  name: string;
}

interface TimesheetTableProps {
  timesheets: TimesheetData[];
  isLoading: boolean;
  onEdit: (timesheet: TimesheetData) => void;
  onDelete: (id: number) => void;
  categories: CategoryOption[];
  statuses: StatusOption[];
}

const TimesheetTable: React.FC<TimesheetTableProps> = ({
  timesheets,
  isLoading,
  onEdit,
  onDelete,
  categories,
  statuses
}) => {
  const getCategoryName = (categoryValue: number) => {
    const category = categories.find(c => c.value === categoryValue);
    return category?.name || 'Unknown';
  };

  const getStatusName = (statusValue: number) => {
    const status = statuses.find(s => s.value === statusValue);
    return status?.name || 'Unknown';
  };

  const getStatusBadgeColor = (statusValue: number) => {
    switch (statusValue) {
      case 1: // Draft
        return 'bg-gray-100 text-gray-800';
      case 2: // Submitted
        return 'bg-blue-100 text-blue-800';
      case 3: // Approved
        return 'bg-green-100 text-green-800';
      case 4: // Rejected
        return 'bg-red-100 text-red-800';
      case 5: // Revised
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryBadgeColor = (categoryValue: number) => {
    switch (categoryValue) {
      case 1: // Absent
        return 'bg-red-100 text-red-800';
      case 2: // Present
        return 'bg-green-100 text-green-800';
      case 3: // Leave
        return 'bg-blue-100 text-blue-800';
      case 4: // Sick
        return 'bg-orange-100 text-orange-800';
      case 5: // Vacation
        return 'bg-purple-100 text-purple-800';
      case 6: // Training
        return 'bg-indigo-100 text-indigo-800';
      case 7: // Meeting
        return 'bg-pink-100 text-pink-800';
      case 8: // Remote
        return 'bg-teal-100 text-teal-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return '--';
    return timeString.substring(0, 5); // HH:MM format
  };

  if (isLoading) {
    return (
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          <div className="animate-pulse">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (timesheets.length === 0) {
    return (
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-12 sm:px-6 text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No timesheets found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating a new timesheet entry.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Task
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Hours
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {timesheets.map((timesheet) => (
              <tr key={timesheet.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div>
                    <div className="font-medium">{formatDate(timesheet.date)}</div>
                    {timesheet.isWeekend && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                        Weekend
                      </span>
                    )}
                    {timesheet.isHoliday && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 mt-1">
                        Holiday
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div className="max-w-xs">
                    <div className="font-medium truncate">{timesheet.task}</div>
                    {timesheet.comment && (
                      <div className="text-gray-500 text-xs mt-1 truncate">{timesheet.comment}</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div>
                    <div className="font-medium">{timesheet.workingHours.toFixed(1)}h</div>
                    {timesheet.overtimeHours > 0 && (
                      <div className="text-amber-600 text-xs">
                        +{timesheet.overtimeHours.toFixed(1)}h OT
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div>
                    <div>{formatTime(timesheet.checkInTime)} - {formatTime(timesheet.checkOutTime)}</div>
                    {timesheet.breakHours > 0 && (
                      <div className="text-xs text-gray-400">
                        Break: {timesheet.breakHours.toFixed(1)}h
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryBadgeColor(timesheet.category)}`}>
                    {getCategoryName(timesheet.category)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(timesheet.status)}`}>
                    {getStatusName(timesheet.status)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {timesheet.workLocation || '--'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => onEdit(timesheet)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onDelete(timesheet.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TimesheetTable;
