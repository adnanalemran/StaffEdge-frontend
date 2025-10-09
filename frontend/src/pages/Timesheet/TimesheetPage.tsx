import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { timesheetService, TimesheetStatus, Category, TimesheetReport } from '../../services/timesheetService';
import useAuth from '../../hooks/useAuth';
import DataTable from '../../components/common/DataTable';

const TimesheetPage: React.FC = () => {
  const navigate = useNavigate();
  const { getRole } = useAuth();
  const userRole = getRole();
  const isAdmin = userRole === 0;
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');

  // Get current week dates
  const getWeekDates = (date: Date) => {
    const week = [];
    const startDate = new Date(date);
    const day = startDate.getDay();
    const diff = startDate.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday start
    startDate.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const weekDate = new Date(startDate);
      weekDate.setDate(startDate.getDate() + i);
      week.push(weekDate);
    }
    return week;
  };

  const weekDates = getWeekDates(currentWeek);
  const startDate = weekDates[0].toISOString().split('T')[0];
  const endDate = weekDates[6].toISOString().split('T')[0];

  // Fetch timesheet entries
  const { data: timesheetData, isLoading } = useQuery({
    queryKey: ['allusertimesheets', startDate, endDate],
    queryFn: () => timesheetService.getAllTimesheets()
  });

  // Fetch summary for current period
  const { data: summaryData } = useQuery({
    queryKey: ['timesheetSummary', startDate, endDate],
    queryFn: () => timesheetService.getTimesheetSummary(startDate, endDate)
  });


 
 
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Time Sheet
            </h1>
            <p className="text-gray-600 mt-1">
              {viewMode === 'week'
                ? `Week of ${weekDates[0].toLocaleDateString()} - ${weekDates[6].toLocaleDateString()}`
                : 'Monthly View'
              }
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Link
              to="/timesheet/create"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Entry
            </Link>


            <Link
              to="/timesheet/approval"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Approvals
            </Link>

          </div>
        </div>
      </div>

      {/* Quick Stats */}
      {summaryData?.data && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Hours</dt>
                    <dd className="text-lg font-medium text-gray-900">{summaryData.data.totalHours}h</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Overtime</dt>
                    <dd className="text-lg font-medium text-gray-900">{summaryData.data.overtimeHours}h</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Working Days</dt>
                    <dd className="text-lg font-medium text-gray-900">{summaryData.data.workingDays}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Avg Hours/Day</dt>
                    <dd className="text-lg font-medium text-gray-900">{summaryData.data.averageHoursPerDay}h</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Week Navigation */}
   

      {/* Recent Entries */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Entries</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Timesheet entries
          </p>
        </div>
        <div className="overflow-x-auto">
          

          <DataTable
            data={timesheetData ?.data || []}
            emptyMessage='No timesheet entries found.'
            loading={isLoading}
            showSearchBar={true}
            pagination={true}
            columns={[
              {
                key: 'date' as const,
                header: 'Date',
                render: (_value: unknown, row: TimesheetReport) => new Date(row.date).toLocaleDateString()
              },
              {
                key: 'task' as const,
                header: 'Task',
                render: (_value: unknown, row: TimesheetReport) => row.task
              },
              {
                key: 'Working Hours' as const,
                header: 'Working Hours',
                render: (_value: unknown, row: TimesheetReport) => <>{row.workingHours}Hr</>
              }, {
                key: 'User' as const,
                header: 'User',
                render: (_value: unknown, row: TimesheetReport) => row.user?.name
              },
            ]}
          />

        </div>


      </div>
    </div>
  );
};

export default TimesheetPage;
