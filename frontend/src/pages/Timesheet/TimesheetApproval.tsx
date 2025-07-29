import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { timesheetService, TimesheetData, Status, TimesheetApprovalRequest, BulkTimesheetApprovalRequest } from '../../services/timesheetService';

const TimesheetApproval: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedTimesheets, setSelectedTimesheets] = useState<number[]>([]);
  const [approvalComment, setApprovalComment] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkAction, setBulkAction] = useState<'approve' | 'reject' | null>(null);

  // Fetch pending timesheets
  const { data: pendingTimesheets, isLoading, error } = useQuery({
    queryKey: ['pendingTimesheets'],
    queryFn: () => timesheetService.getByStatus(Status.Submitted)
  });

  // Individual approval mutation
  const approveMutation = useMutation({
    mutationFn: (data: TimesheetApprovalRequest) => timesheetService.approveTimesheet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingTimesheets'] });
    }
  });

  // Individual rejection mutation
  const rejectMutation = useMutation({
    mutationFn: (data: TimesheetApprovalRequest) => timesheetService.rejectTimesheet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingTimesheets'] });
    }
  });

  // Bulk approval mutation
  const bulkApproveMutation = useMutation({
    mutationFn: (data: BulkTimesheetApprovalRequest) => timesheetService.bulkApprove(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingTimesheets'] });
      setSelectedTimesheets([]);
      setShowBulkModal(false);
      setApprovalComment('');
    }
  });

  const handleSelectTimesheet = (timesheetId: number) => {
    setSelectedTimesheets(prev => 
      prev.includes(timesheetId)
        ? prev.filter(id => id !== timesheetId)
        : [...prev, timesheetId]
    );
  };

  const handleSelectAll = () => {
    if (pendingTimesheets?.data) {
      setSelectedTimesheets(
        selectedTimesheets.length === pendingTimesheets.data.length
          ? []
          : pendingTimesheets.data.map((t: TimesheetData) => t.id)
      );
    }
  };

  const handleIndividualApproval = (timesheetId: number, action: 'approve' | 'reject') => {
    const comment = prompt(`Enter comment for ${action}:`);
    
    const data: TimesheetApprovalRequest = {
      timesheetId,
      status: action === 'approve' ? Status.Approved : Status.Rejected,
      approvalComment: comment || undefined
    };

    if (action === 'approve') {
      approveMutation.mutate(data);
    } else {
      rejectMutation.mutate(data);
    }
  };

  const handleBulkAction = (action: 'approve' | 'reject') => {
    if (selectedTimesheets.length === 0) return;
    setBulkAction(action);
    setShowBulkModal(true);
  };

  const confirmBulkAction = () => {
    if (!bulkAction || selectedTimesheets.length === 0) return;

    const data: BulkTimesheetApprovalRequest = {
      timesheetIds: selectedTimesheets,
      status: bulkAction === 'approve' ? Status.Approved : Status.Rejected,
      approvalComment: approvalComment || undefined
    };

    bulkApproveMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading pending timesheets. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Timesheet Approval</h1>
          <div className="flex space-x-2">
            {selectedTimesheets.length > 0 && (
              <>
                <button
                  onClick={() => handleBulkAction('approve')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Bulk Approve ({selectedTimesheets.length})
                </button>
                <button
                  onClick={() => handleBulkAction('reject')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Bulk Reject ({selectedTimesheets.length})
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Timesheet Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Pending Timesheets for Approval
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Review and approve or reject submitted timesheet entries.
          </p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={pendingTimesheets?.data && selectedTimesheets.length === pendingTimesheets.data.length}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Task
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hours
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pendingTimesheets?.data?.map((timesheet: TimesheetData) => (
                <tr key={timesheet.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedTimesheets.includes(timesheet.id)}
                      onChange={() => handleSelectTimesheet(timesheet.id)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {timesheet.user?.userName || `User ${timesheet.userId}`}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(timesheet.date).toLocaleDateString()}
                    {timesheet.isWeekend && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        Weekend
                      </span>
                    )}
                    {timesheet.isHoliday && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                        Holiday
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="max-w-xs truncate" title={timesheet.task}>
                      {timesheet.task}
                    </div>
                    {timesheet.comment && (
                      <div className="text-xs text-gray-500 mt-1" title={timesheet.comment}>
                        {timesheet.comment.substring(0, 50)}
                        {timesheet.comment.length > 50 && '...'}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {timesheet.workingHours}h
                    {timesheet.overtimeHours > 0 && (
                      <span className="text-amber-600 ml-1">(+{timesheet.overtimeHours}h OT)</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {timesheet.checkInTime && timesheet.checkOutTime ? (
                      <div>
                        <div>{timesheet.checkInTime} - {timesheet.checkOutTime}</div>
                        {timesheet.breakStartTime && timesheet.breakEndTime && (
                          <div className="text-xs text-gray-400">
                            Break: {timesheet.breakStartTime} - {timesheet.breakEndTime}
                          </div>
                        )}
                        {timesheet.workLocation && (
                          <div className="text-xs text-gray-400">
                            {timesheet.workLocation}
                          </div>
                        )}
                      </div>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleIndividualApproval(timesheet.id, 'approve')}
                        disabled={approveMutation.isPending}
                        className="text-green-600 hover:text-green-900 disabled:opacity-50"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleIndividualApproval(timesheet.id, 'reject')}
                        disabled={rejectMutation.isPending}
                        className="text-red-600 hover:text-red-900 disabled:opacity-50"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(!pendingTimesheets?.data || pendingTimesheets.data.length === 0) && (
          <div className="text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No pending timesheets</h3>
            <p className="mt-1 text-sm text-gray-500">There are no timesheet entries waiting for approval.</p>
          </div>
        )}
      </div>

      {/* Bulk Action Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setShowBulkModal(false)}></div>
            </div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${
                    bulkAction === 'approve' ? 'bg-green-100' : 'bg-red-100'
                  } sm:mx-0 sm:h-10 sm:w-10`}>
                    {bulkAction === 'approve' ? (
                      <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      {bulkAction === 'approve' ? 'Bulk Approve' : 'Bulk Reject'} Timesheets
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to {bulkAction} {selectedTimesheets.length} selected timesheet(s)?
                      </p>
                      <div className="mt-4">
                        <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
                          Comment (Optional)
                        </label>
                        <textarea
                          id="comment"
                          rows={3}
                          value={approvalComment}
                          onChange={(e) => setApprovalComment(e.target.value)}
                          placeholder="Enter approval/rejection comment..."
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={confirmBulkAction}
                  disabled={bulkApproveMutation.isPending}
                  className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 ${
                    bulkAction === 'approve'
                      ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                      : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                  }`}
                >
                  {bulkApproveMutation.isPending ? 'Processing...' : `${bulkAction === 'approve' ? 'Approve' : 'Reject'} All`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimesheetApproval;
