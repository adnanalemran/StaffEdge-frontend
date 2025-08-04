import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { leaveApplicationService, LeaveApplicationStatusEnum } from '../services/leaveApplicationService';
import { leaveService } from '../services/leaveService';
import useAuth from '../hooks/useAuth';

const LeaveManagementDashboard: React.FC = () => {
  const { getRole } = useAuth();
  const userRole = getRole();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Fetch data for dashboard
  const { data: applications = [] } = useQuery({
    queryKey: ['leaveApplications', 'dashboard'],
    queryFn: () => userRole === 0 ? 
      leaveApplicationService.getAllLeaveApplications() : 
      leaveApplicationService.getMyLeaveApplications()
  });

  const { data: leaves = [] } = useQuery({
    queryKey: ['leaves'],
    queryFn: leaveService.getAllLeaves
  });

  // Dashboard statistics
  const stats = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    const thisYearApplications = applications.filter(app => 
      new Date(app.startDate).getFullYear() === currentYear
    );

    return {
      total: applications.length,
      pending: applications.filter(app => app.status === LeaveApplicationStatusEnum.Pending).length,
      approved: applications.filter(app => app.status === LeaveApplicationStatusEnum.Approved).length,
      rejected: applications.filter(app => app.status === LeaveApplicationStatusEnum.Rejected).length,
      thisYear: thisYearApplications.length,
      thisYearDays: thisYearApplications
        .filter(app => app.status === LeaveApplicationStatusEnum.Approved)
        .reduce((sum, app) => sum + app.daysRequested, 0)
    };
  }, [applications]);

  // Leave type breakdown
  const leaveTypeStats = React.useMemo(() => {
    return leaves.map(leave => {
      const leaveApps = applications.filter(app => 
        app.leaveId === leave.id && 
        app.status === LeaveApplicationStatusEnum.Approved &&
        new Date(app.startDate).getFullYear() === selectedYear
      );
      const usedDays = leaveApps.reduce((sum, app) => sum + app.daysRequested, 0);
      
      return {
        ...leave,
        usedDays,
        remainingDays: leave.allowedDays - usedDays,
        applications: leaveApps.length
      };
    });
  }, [leaves, applications, selectedYear]);

  // Recent applications
  const recentApplications = React.useMemo(() => {
    return [...applications]
      .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime())
      .slice(0, 5);
  }, [applications]);

  // Monthly trends
  const monthlyTrends = React.useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => {
      const monthApps = applications.filter(app => {
        const appDate = new Date(app.startDate);
        return appDate.getFullYear() === selectedYear && appDate.getMonth() === index;
      });
      
      return {
        month,
        applications: monthApps.length,
        approved: monthApps.filter(app => app.status === LeaveApplicationStatusEnum.Approved).length,
        days: monthApps
          .filter(app => app.status === LeaveApplicationStatusEnum.Approved)
          .reduce((sum, app) => sum + app.daysRequested, 0)
      };
    });
  }, [applications, selectedYear]);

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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {userRole === 0 ? 'Leave Management Dashboard' : 'My Leave Dashboard'}
          </h1>
          <p className="text-gray-600">
            {userRole === 0 ? 'Overview of all employee leave applications' : 'Your leave summary and statistics'}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Year:</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            {[2024, 2023, 2022].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-semibold">📊</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Applications</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <span className="text-yellow-600 font-semibold">⏳</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.pending}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-semibold">✅</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Approved</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.approved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 font-semibold">📅</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Days Taken ({selectedYear})</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.thisYearDays}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leave Type Breakdown */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Leave Type Breakdown ({selectedYear})</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {leaveTypeStats.map((leave) => (
                <div key={leave.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ backgroundColor: leave.color || '#3B82F6' }}
                    />
                    <div>
                      <p className="font-medium text-gray-900">{leave.name}</p>
                      <p className="text-sm text-gray-500">{leave.applications} applications</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {leave.usedDays}/{leave.allowedDays} days
                    </p>
                    <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${Math.min((leave.usedDays / leave.allowedDays) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Applications</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentApplications.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No recent applications</p>
              ) : (
                recentApplications.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <p className="font-medium text-gray-900">{app.userName}</p>
                        <span className="mx-2 text-gray-400">•</span>
                        <p className="text-sm text-gray-600">{app.leaveName}</p>
                      </div>
                      <p className="text-sm text-gray-500">
                        {formatDate(app.startDate)} - {formatDate(app.endDate)} ({app.daysRequested} days)
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      {getStatusBadge(app.status)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Monthly Trends ({selectedYear})</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-12 gap-2">
            {monthlyTrends.map((month, index) => (
              <div key={index} className="text-center">
                <div className="text-xs font-medium text-gray-500 mb-2">{month.month}</div>
                <div className="space-y-1">
                  <div 
                    className="bg-blue-200 rounded"
                    style={{ height: `${Math.max(month.applications * 4, 4)}px` }}
                    title={`${month.applications} applications`}
                  />
                  <div className="text-xs text-gray-600">{month.applications}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-200 rounded mr-2" />
              <span>Applications</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveManagementDashboard;
