import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { timesheetService, Status } from '../../services/timesheetService';
import useAuth from '../../hooks/useAuth';

const TimesheetStatusSummary: React.FC = () => {
  const { getRole } = useAuth();
  const userRole = getRole();
  
  // Get user's timesheets for status overview
  const { data: userTimesheets, isLoading } = useQuery({
    queryKey: ['userTimesheets'],
    queryFn: () => timesheetService.getByUserId()
  });

  // Calculate status counts
  const statusCounts = React.useMemo(() => {
    if (!userTimesheets?.data) return null;
    
    const counts = userTimesheets.data.reduce((acc, timesheet) => {
      acc[timesheet.status] = (acc[timesheet.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      draft: counts[Status.Draft] || 0,
      submitted: counts[Status.Submitted] || 0,
      approved: counts[Status.Approved] || 0,
      rejected: counts[Status.Rejected] || 0,
      total: userTimesheets.data.length
    };
  }, [userTimesheets]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'text-gray-600 bg-gray-100';
      case 'submitted': return 'text-yellow-600 bg-yellow-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-blue-600 bg-blue-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        );
      case 'submitted':
        return (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'approved':
        return (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'rejected':
        return (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      default:
        return (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!statusCounts) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Timesheet Status</h3>
        <p className="text-gray-500">No timesheet data available.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Timesheet Status Overview</h3>
        <span className="text-sm text-gray-500">Total: {statusCounts.total} entries</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Draft */}
        <div className="relative">
          <div className={`${getStatusColor('draft')} rounded-lg p-4`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {getStatusIcon('draft')}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">Draft</p>
                <p className="text-lg font-semibold">{statusCounts.draft}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Submitted */}
        <div className="relative">
          <div className={`${getStatusColor('submitted')} rounded-lg p-4`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {getStatusIcon('submitted')}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">Pending</p>
                <p className="text-lg font-semibold">{statusCounts.submitted}</p>
              </div>
            </div>
          </div>
          {statusCounts.submitted > 0 && (
            <div className="absolute -top-1 -right-1 h-3 w-3 bg-yellow-400 rounded-full animate-pulse"></div>
          )}
        </div>

        {/* Approved */}
        <div className="relative">
          <div className={`${getStatusColor('approved')} rounded-lg p-4`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {getStatusIcon('approved')}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">Approved</p>
                <p className="text-lg font-semibold">{statusCounts.approved}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Rejected */}
        <div className="relative">
          <div className={`${getStatusColor('rejected')} rounded-lg p-4`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {getStatusIcon('rejected')}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">Rejected</p>
                <p className="text-lg font-semibold">{statusCounts.rejected}</p>
              </div>
            </div>
          </div>
          {statusCounts.rejected > 0 && (
            <div className="absolute -top-1 -right-1 h-3 w-3 bg-red-400 rounded-full"></div>
          )}
        </div>
      </div>

      {/* Admin View: Additional Statistics */}
      {userRole === 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Admin Overview</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Approval Rate:</span>
              <span className="font-medium">
                {statusCounts.total > 0 
                  ? Math.round((statusCounts.approved / statusCounts.total) * 100) 
                  : 0}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pending Review:</span>
              <span className="font-medium text-yellow-600">{statusCounts.submitted}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimesheetStatusSummary;
