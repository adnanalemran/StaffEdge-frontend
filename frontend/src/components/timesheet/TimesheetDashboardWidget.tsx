import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { timesheetService, Status } from '../../services/timesheetService';
import useAuth from '../../hooks/useAuth';

const TimesheetDashboardWidget: React.FC = () => {
  const { getRole } = useAuth();
  const userRole = getRole();
  const isAdmin = userRole === 0;

  // Get current month summary
  const { data: summaryData, isLoading } = useQuery({
    queryKey: ['timesheetCurrentMonth'],
    queryFn: () => timesheetService.getCurrentMonth()
  });

  // Get pending approvals count for admins
  const { data: pendingApprovals } = useQuery({
    queryKey: ['pendingApprovalsCount'],
    queryFn: () => timesheetService.getAllTimesheets(),
    enabled: isAdmin,
    select: (data) => ({
      ...data,
      data: data.data?.filter(timesheet => timesheet.status === Status.Submitted) || []
    })
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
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

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Timesheet Overview</h3>
          <Link
            to="/timesheet"
            className="text-indigo-600 hover:text-indigo-500 text-sm font-medium"
          >
            View All →
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">This Month</p>
                <p className="text-lg font-semibold text-gray-900">
                  {summaryData?.data?.totalHours || 0}h
                </p>
              </div>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Days Present</p>
                <p className="text-lg font-semibold text-gray-900">
                  {summaryData?.data?.presentDays || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Admin-specific section */}
        {isAdmin && (
          <div className="border-t pt-4">
            <div className="bg-amber-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-amber-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Pending Approvals</p>
                    <p className="text-xs text-gray-500">Require your attention</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-lg font-bold text-amber-600">
                    {pendingApprovals?.data?.length || 0}
                  </span>
                  <Link
                    to="/timesheet/approval"
                    className="ml-3 inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded text-amber-700 bg-amber-100 hover:bg-amber-200"
                  >
                    Review
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-6 flex space-x-3">
          <Link
            to="/timesheet/create"
            className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Entry
          </Link>
          <Link
            to="/timesheet/my-reports"
            className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Reports
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TimesheetDashboardWidget;
