import React, { useState, useEffect } from 'react';
import { 
  roleManagementService, 
  UserWithRoleDetailsData, 
  RoleData
} from '../../services/roleManagementService';
import DataTable from '../../components/common/DataTable';

const RoleManagement: React.FC = () => {
  const [users, setUsers] = useState<UserWithRoleDetailsData[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleData[]>([]);
  const [roleStats, setRoleStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, rolesData, statsData] = await Promise.all([
        roleManagementService.getAllUsersWithRoles(),
        roleManagementService.getAvailableRoles(),
        roleManagementService.getRoleStatistics()
      ]);
      
      setUsers(usersData);
      setAvailableRoles(rolesData);
      setRoleStats(statsData);
    } catch (error: unknown) {
      console.error('Error loading role management data:', error);
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        alert('Authentication required. Please login as an administrator.');
        window.location.href = '/signin';
      } else if (err.response?.status === 403) {
        alert('Access denied. Only administrators can access role management.');
      } else {
        alert('Failed to load role management data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: number, newRole: number) => {
    try {
      const result = await roleManagementService.changeUserRole({
        userId,
        newRole
      });

      if (result.success) {
        alert(result.message);
        await loadData(); // Refresh data
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error('Error changing user role:', error);
      alert('Failed to change user role');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Define table columns
  const tableColumns = [
    {
      key: 'user',
      header: 'User',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 flex-shrink-0">
            {user.photoURL ? (
              <img className="w-8 h-8 rounded-full object-cover" src={user.photoURL} alt="" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-900 truncate">{user.name || 'N/A'}</p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Role',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
          user.userRole === 1 ? 'bg-red-100 text-red-800' :
          user.userRole === 2 ? 'bg-blue-100 text-blue-800' : 
          'bg-gray-100 text-gray-800'
        }`}>
          {user.roleName}
        </span>
      )
    },
    {
      key: 'createdDate',
      header: 'Joined',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <span className="text-sm text-gray-500">
          {new Date(user.createdDate).toLocaleDateString()}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Change Role',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <select
          value={user.userRole}
          onChange={(e) => handleRoleChange(user.id, parseInt(e.target.value))}
          className="text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
        >
          {availableRoles.map((role) => (
            <option key={role.roleId} value={role.roleId}>
              {role.roleName}
            </option>
          ))}
        </select>
      )
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Minimalist Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Role Management</h1>
          <p className="text-gray-600">Manage user roles and permissions</p>
        </div>

        {/* Simple Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {Object.entries(roleStats).map(([roleName, count]) => (
            <div key={roleName} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{roleName}</p>
                  <p className="text-2xl font-semibold text-gray-900">{count}</p>
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  roleName === 'Administrator' ? 'bg-red-100' :
                  roleName === 'User' ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                  {roleName === 'Administrator' ? (
                    <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  ) : roleName === 'User' ? (
                    <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Total: {users.length} users</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadData()}
              className="px-4 py-2 text-gray-600 text-sm rounded-lg hover:bg-gray-100 transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Clean Table */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <DataTable<UserWithRoleDetailsData>
            columns={tableColumns}
            data={users}
            loading={loading}
            emptyMessage="No users found"
            pagination={true}
            pageSize={15}
            showSerialNumber={false}
            pageSizeOptions={[10, 15, 25, 50]}
            showPaginationInfo={true}
            searchable={true}
            searchPlaceholder="Search users..."
            searchableColumns={['name', 'email', 'roleName']}
          />
        </div>
      </div>
    </div>
  );
};

export default RoleManagement;
