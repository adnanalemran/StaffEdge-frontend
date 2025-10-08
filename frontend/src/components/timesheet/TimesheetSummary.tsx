import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { timesheetService, TimesheetStatus, TimesheetReport } from '../../services/timesheetService';
import { Link } from 'react-router-dom';

interface TimesheetSummaryProps {
  className?: string;
}

const TimesheetSummary: React.FC<TimesheetSummaryProps> = ({ className = '' }) => {
  const currentWeek = new Date();
  const startOfWeek = new Date(currentWeek);
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
  startOfWeek.setDate(diff);
  
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  const { data: weeklyData, isLoading } = useQuery({
    queryKey: ['weeklySummary', startOfWeek.toISOString().split('T')[0], endOfWeek.toISOString().split('T')[0]],
    queryFn: () => timesheetService.getTimesheetSummary(
      startOfWeek.toISOString().split('T')[0], 
      endOfWeek.toISOString().split('T')[0]
    )
  });

  const { data: recentEntries } = useQuery({
    queryKey: ['recentEntries'],
    queryFn: () => timesheetService.getTimesheetReports(
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      new Date().toISOString().split('T')[0]
    )
  });

  if (isLoading) {
    return (
      <div className={`bg-white shadow rounded-lg p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: TimesheetStatus) => {
    switch (status) {
      case TimesheetStatus.Approved:
        return 'text-green-600';
      case TimesheetStatus.Submitted:
        return 'text-yellow-600';
      case TimesheetStatus.Rejected:
        return 'text-red-600';
      case TimesheetStatus.Draft:
        return 'text-gray-600';
      default:
        return 'text-blue-600';
    }
  };

  return (
    <div className={`bg-white shadow rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Timesheet Summary</h3>
        <Link
          to="/timesheet"
          className="text-sm text-indigo-600 hover:text-indigo-500"
        >
          View all
        </Link>
      </div>

      {/* Weekly Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">
            {weeklyData?.data?.totalHours || 0}h
          </div>
          <div className="text-sm text-gray-500">This Week</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-amber-600">
            {weeklyData?.data?.overtimeHours || 0}h
          </div>
          <div className="text-sm text-gray-500">Overtime</div>
        </div>
      </div>

      {/* Recent Entries */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Recent Entries</h4>
        <div className="space-y-3">
          {recentEntries?.data?.slice(0, 3).map((entry: TimesheetReport) => (
            <div key={entry.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {entry.task}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(entry.date).toLocaleDateString()} • {entry.workingHours}h
                </div>
              </div>
              <div className={`text-xs font-medium ${getStatusColor(entry.status)}`}>
                {TimesheetStatus[entry.status]}
              </div>
            </div>
          ))}
          
          {(!recentEntries?.data || recentEntries.data.length === 0) && (
            <div className="text-center py-4">
              <div className="text-gray-400 mb-2">
                <svg className="mx-auto h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-sm text-gray-500 mb-2">No entries yet</p>
              <Link
                to="/timesheet/create"
                className="text-xs text-indigo-600 hover:text-indigo-500"
              >
                Create your first entry
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex space-x-3">
          <Link
            to="/timesheet/create"
            className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Entry
          </Link>
          <Link
            to="/timesheet/my-reports"
            className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Reports
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TimesheetSummary;
