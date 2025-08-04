import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  leaveApplicationService, 
  CreateLeaveApplication,
  LeaveApplicationStatusEnum
} from '../services/leaveApplicationService';
import { leaveService, Leave } from '../services/leaveService';
import useAuth from '../hooks/useAuth';

const LeaveApplicationManagement: React.FC = () => {
  const { getRole } = useAuth();
  const userRole = getRole(); // 0 = Admin, 1 = Employee
  
  const [activeTab, setActiveTab] = useState<'my-applications' | 'all-applications' | 'pending-approvals'>('my-applications');
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeaveApplicationStatusEnum | 'all'>('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  
  const queryClient = useQueryClient();

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Fetch leave categories
  const { data: leaves = [] } = useQuery({
    queryKey: ['leaves'],
    queryFn: leaveService.getAllLeaves
  });

  // Fetch leave applications based on active tab
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['leaveApplications', activeTab, statusFilter, searchTerm, dateRange],
    queryFn: () => {
      if (activeTab === 'my-applications') {
        return leaveApplicationService.getMyLeaveApplications();
      } else if (activeTab === 'pending-approvals') {
        return leaveApplicationService.getPendingLeaveApplications();
      } else {
        return leaveApplicationService.getAllLeaveApplications();
      }
    }
  });

  // Filter applications based on search term and status
  const filteredApplications = applications.filter(app => {
    const matchesSearch = searchTerm === '' || 
      app.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.leaveName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.reason && app.reason.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    
    const matchesDateRange = (!dateRange.start || new Date(app.startDate) >= new Date(dateRange.start)) &&
                            (!dateRange.end || new Date(app.endDate) <= new Date(dateRange.end));
    
    return matchesSearch && matchesStatus && matchesDateRange;
  });

  // Create application mutation
  const createMutation = useMutation({
    mutationFn: leaveApplicationService.createLeaveApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveApplications'] });
      setShowCreateForm(false);
      showNotification('success', 'Leave application submitted successfully!');
    },
    onError: (error: unknown) => {
      const errorMessage = error instanceof Error && 'response' in error && 
        typeof error.response === 'object' && error.response !== null &&
        'data' in error.response && typeof error.response.data === 'object' &&
        error.response.data !== null && 'message' in error.response.data
        ? String(error.response.data.message) 
        : 'Failed to submit leave application';
      showNotification('error', errorMessage);
    }
  });

  // Approve/Reject application mutation
  const approveMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: { status: LeaveApplicationStatusEnum; adminComments?: string } }) => 
      leaveApplicationService.approveLeaveApplication(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveApplications'] });
      showNotification('success', 'Leave application status updated successfully!');
    },
    onError: (error: unknown) => {
      const errorMessage = error instanceof Error && 'response' in error && 
        typeof error.response === 'object' && error.response !== null &&
        'data' in error.response && typeof error.response.data === 'object' &&
        error.response.data !== null && 'message' in error.response.data
        ? String(error.response.data.message) 
        : 'Failed to update leave application status';
      showNotification('error', errorMessage);
    }
  });

  const handleApprove = (id: number) => {
    approveMutation.mutate({ 
      id, 
      data: { 
        status: LeaveApplicationStatusEnum.Approved,
        adminComments: 'Approved by admin'
      } 
    });
  };

  const handleReject = (id: number) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      approveMutation.mutate({ 
        id, 
        data: { 
          status: LeaveApplicationStatusEnum.Rejected,
          adminComments: reason
        } 
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status: LeaveApplicationStatusEnum) => {
    const statusConfig = {
      [LeaveApplicationStatusEnum.Pending]: { label: 'Pending', class: 'bg-yellow-100 text-yellow-800' },
      [LeaveApplicationStatusEnum.Approved]: { label: 'Approved', class: 'bg-green-100 text-green-800' },
      [LeaveApplicationStatusEnum.Rejected]: { label: 'Rejected', class: 'bg-red-100 text-red-800' },
      [LeaveApplicationStatusEnum.Cancelled]: { label: 'Cancelled', class: 'bg-gray-100 text-gray-800' },
    };
    
    const config = statusConfig[status];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.class}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {userRole === 0 ? 'Leave Application Management' : 'My Leave Applications'}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {activeTab === 'my-applications' 
            ? 'Apply for leave and manage your leave applications' 
            : 'Review and approve leave applications from employees'
          }
        </p>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`mb-4 p-4 rounded-md ${notification.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {notification.message}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('my-applications')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'my-applications'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Applications
            </button>
            {/* Only show admin tabs for Admins */}
            {userRole === 0 && (
              <>
                <button
                  onClick={() => setActiveTab('pending-approvals')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'pending-approvals'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Pending Approvals
                  {applications.filter(app => app.status === LeaveApplicationStatusEnum.Pending).length > 0 && (
                    <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded-full">
                      {applications.filter(app => app.status === LeaveApplicationStatusEnum.Pending).length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('all-applications')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'all-applications'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  All Applications
                </button>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              placeholder="Search by employee, leave type, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as LeaveApplicationStatusEnum | 'all')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value={LeaveApplicationStatusEnum.Pending}>Pending</option>
              <option value={LeaveApplicationStatusEnum.Approved}>Approved</option>
              <option value={LeaveApplicationStatusEnum.Rejected}>Rejected</option>
              <option value={LeaveApplicationStatusEnum.Cancelled}>Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        {(searchTerm || statusFilter !== 'all' || dateRange.start || dateRange.end) && (
          <div className="mt-2">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDateRange({ start: '', end: '' });
              }}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Create Application Button */}
      {activeTab === 'my-applications' && (
        <div className="mb-4">
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {showCreateForm ? 'Cancel' : 'Apply for Leave'}
          </button>
        </div>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <CreateApplicationForm
          leaves={leaves}
          onSubmit={(data) => createMutation.mutate(data)}
          onCancel={() => setShowCreateForm(false)}
          isLoading={createMutation.isPending}
        />
      )}

      {/* Applications List */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              {activeTab === 'my-applications' ? 'My Leave Applications' : 
               activeTab === 'pending-approvals' ? 'Pending Approvals' : 'All Leave Applications'}
            </h3>
            <div className="text-sm text-gray-500">
              Showing {filteredApplications.length} of {applications.length} applications
            </div>
          </div>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-500">Loading applications...</p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-4xl mb-2">📋</div>
              <p className="text-gray-500">
                {applications.length === 0 ? 'No applications found' : 'No applications match your filters'}
              </p>
              {activeTab === 'my-applications' && !showCreateForm && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Apply for Leave
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Leave Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Start Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      End Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Days
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reason
                    </th>
                    {userRole === 0 && activeTab !== 'my-applications' && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredApplications.map((application) => (
                    <tr key={application.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">
                                {application.userName.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">{application.userName}</div>
                            <div className="text-sm text-gray-500">{application.userEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center">
                          {application.leaveColor && (
                            <div 
                              className="w-3 h-3 rounded-full mr-2" 
                              style={{ backgroundColor: application.leaveColor }}
                            />
                          )}
                          <span className="font-medium">{application.leaveName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="font-medium">{formatDate(application.startDate)}</div>
                        <div className="text-xs text-gray-400">
                          {new Date(application.startDate).toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="font-medium">{formatDate(application.endDate)}</div>
                        <div className="text-xs text-gray-400">
                          {new Date(application.endDate).toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {application.daysRequested} {application.daysRequested === 1 ? 'day' : 'days'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          {getStatusBadge(application.status)}
                          {application.approvedByUserName && (
                            <div className="text-xs text-gray-500">
                              by {application.approvedByUserName}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                        <div className="truncate" title={application.reason || ''}>
                          {application.reason || '-'}
                        </div>
                        {application.adminComments && (
                          <div className="text-xs text-red-600 mt-1">
                            Admin: {application.adminComments}
                          </div>
                        )}
                        {application.attachmentUrl && (
                          <a 
                            href={application.attachmentUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 mt-1 block"
                          >
                            📎 View Attachment
                          </a>
                        )}
                      </td>
                      {userRole === 0 && activeTab !== 'my-applications' && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {application.status === LeaveApplicationStatusEnum.Pending ? (
                            <div className="flex flex-col space-y-1">
                              <button
                                onClick={() => handleApprove(application.id)}
                                disabled={approveMutation.isPending}
                                className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 disabled:opacity-50 transition-colors"
                              >
                                ✓ Approve
                              </button>
                              <button
                                onClick={() => handleReject(application.id)}
                                disabled={approveMutation.isPending}
                                className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 disabled:opacity-50 transition-colors"
                              >
                                ✗ Reject
                              </button>
                            </div>
                          ) : (
                            <div className="text-center">
                              <span className="text-gray-500 text-xs">
                                {application.status === LeaveApplicationStatusEnum.Approved ? '✓ Approved' : '✗ Rejected'}
                              </span>
                              {application.approvedDate && (
                                <div className="text-xs text-gray-400 mt-1">
                                  {formatDate(application.approvedDate)}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Create Application Form Component
const CreateApplicationForm: React.FC<{
  leaves: Leave[];
  onSubmit: (data: CreateLeaveApplication) => void;
  onCancel: () => void;
  isLoading: boolean;
}> = ({ leaves, onSubmit, onCancel, isLoading }) => {
  const [formData, setFormData] = useState<CreateLeaveApplication>({
    leaveId: 0,
    startDate: '',
    endDate: '',
    reason: '',
    attachmentUrl: ''
  });

  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [remainingDays, setRemainingDays] = useState<number | null>(null);

  // Calculate days between start and end date
  const calculateDays = (start: string, end: string): number => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const timeDiff = endDate.getTime() - startDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Include both start and end dates
  };

  const daysRequested = calculateDays(formData.startDate, formData.endDate);
  const selectedLeave = leaves.find(leave => leave.id === formData.leaveId);

  // Fetch remaining days when leave type changes
  React.useEffect(() => {
    if (formData.leaveId > 0) {
      leaveApplicationService.getRemainingLeaveDays(formData.leaveId)
        .then((days: number) => setRemainingDays(days))
        .catch(() => setRemainingDays(null));
    } else {
      setRemainingDays(null);
    }
  }, [formData.leaveId]);

  // Validate form
  React.useEffect(() => {
    const errors: string[] = [];
    
    if (formData.leaveId === 0) {
      errors.push('Please select a leave type');
    }
    
    if (!formData.startDate) {
      errors.push('Start date is required');
    }
    
    if (!formData.endDate) {
      errors.push('End date is required');
    }
    
    if (formData.startDate && formData.endDate) {
      if (new Date(formData.endDate) < new Date(formData.startDate)) {
        errors.push('End date must be after start date');
      }
      
      if (remainingDays !== null && daysRequested > remainingDays) {
        errors.push(`Requested days (${daysRequested}) exceed remaining days (${remainingDays})`);
      }
    }
    
    setValidationErrors(errors);
  }, [formData, remainingDays, daysRequested]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validationErrors.length === 0) {
      onSubmit(formData);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg mb-6">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
          Apply for Leave
        </h3>
        
        {validationErrors.length > 0 && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-3">
            <div className="flex">
              <div className="text-red-400">⚠️</div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Please fix the following errors:</h3>
                <ul className="mt-1 text-sm text-red-700 list-disc list-inside">
                  {validationErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type *</label>
              <select
                value={formData.leaveId}
                onChange={(e) => setFormData({ ...formData, leaveId: parseInt(e.target.value) })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={0}>Select Leave Type</option>
                {leaves.filter(leave => leave.isActive).map(leave => (
                  <option key={leave.id} value={leave.id}>
                    {leave.name} ({leave.allowedDays} days allowed)
                  </option>
                ))}
              </select>
              {selectedLeave && remainingDays !== null && (
                <p className="mt-1 text-sm text-gray-600">
                  Remaining days: <span className="font-medium text-blue-600">{remainingDays}</span> / {selectedLeave.allowedDays}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Days Requested
                {daysRequested > 0 && (
                  <span className="ml-2 text-blue-600 font-medium">({daysRequested} days)</span>
                )}
              </label>
              <div className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-700">
                {daysRequested > 0 ? `${daysRequested} days` : 'Select dates to calculate'}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
                min={formData.startDate || new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Attachment URL</label>
              <input
                type="url"
                value={formData.attachmentUrl}
                onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/document.pdf"
              />
              <p className="mt-1 text-sm text-gray-500">Optional: Provide a link to supporting documents</p>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Please provide a reason for your leave..."
            />
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || validationErrors.length > 0}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeaveApplicationManagement;
