import React, { useState, useEffect } from 'react';
import {
  roleManagementService,
  UserWithRoleDetailsData,
  RoleData
} from '../../services/roleManagementService';
import DataTable from '../../components/common/DataTable';
import Label from '../../components/form/Label';
import Select from '../../components/common/Select';
import { Modal } from '../../components/common/Modal';

const RoleManagement: React.FC = () => {
  const [users, setUsers] = useState<UserWithRoleDetailsData[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleData[]>([]);
  const [roleStats, setRoleStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [pendingRoleChange, setPendingRoleChange] = useState<{
    userId: number;
    newRole: number;
    userName: string;
    currentRoleName: string;
    newRoleName: string;
  } | null>(null);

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
    const user = users.find(u => u.id === userId);
    const newRoleData = availableRoles.find(r => r.roleId === newRole);
    
    if (!user || !newRoleData) return;
    
    // Show confirmation modal
    setPendingRoleChange({
      userId,
      newRole,
      userName: user.name || 'Unknown User',
      currentRoleName: user.roleName,
      newRoleName: newRoleData.roleName
    });
    setIsConfirmModalOpen(true);
  };

  const confirmRoleChange = async () => {
    if (!pendingRoleChange) return;
    
    try {
      const result = await roleManagementService.changeUserRole({
        userId: pendingRoleChange.userId,
        newRole: pendingRoleChange.newRole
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
    } finally {
      setIsConfirmModalOpen(false);
      setPendingRoleChange(null);
    }
  };

  const cancelRoleChange = () => {
    setIsConfirmModalOpen(false);
    setPendingRoleChange(null);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Define table columns
  const columns = [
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
            <Label>
              {user.name || 'N/A'}
            </Label>
            <Label className='text-xs'>
              {user.email}
            </Label>

          </div>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Role',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${user.userRole === 1 ? 'bg-red-100 text-red-800' :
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
        <Select
          label=""
          options={availableRoles.map(role => ({
            value: role.roleId.toString(),
            label: role.roleName
          }))}
          value={user.userRole.toString()}
          onChange={(e) => handleRoleChange(user.id, parseInt(e.target.value))}
          className="min-w-[120px] text-sm"
        />
      )
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen  flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen  p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Minimalist Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Role Management</h1>
          <p className="text-gray-600">Manage user roles and permissions</p>
        </div>

        {/* Simple Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {Object.entries(roleStats).map(([roleName, count]) => (
            <div key={roleName} className="bg-gray-50 rounded-lg p-4 border ">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{roleName}</p>
                  <p className="text-2xl font-semibold text-gray-900">{count}</p>
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${roleName === 'Administrator' ? 'bg-red-100' :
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
        <div className=" ">
          <DataTable<UserWithRoleDetailsData>
            columns={columns}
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

        {/* Role Change Confirmation Modal */}
        <Modal isOpen={isConfirmModalOpen} onClose={cancelRoleChange} size="md">
          <Modal.Header onClose={cancelRoleChange}>
            <Modal.Title>Confirm Role Change</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="p-4">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Change User Role
                  </h3>
                  <p className="text-sm text-gray-500">
                    This action will change the user's permissions immediately.
                  </p>
                </div>
              </div>
              
              {pendingRoleChange && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">User:</span>
                      <span className="text-sm text-gray-900">{pendingRoleChange.userName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">Current Role:</span>
                      <span className="text-sm text-gray-900">{pendingRoleChange.currentRoleName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">New Role:</span>
                      <span className="text-sm font-medium text-blue-600">{pendingRoleChange.newRoleName}</span>
                    </div>
                  </div>
                </div>
              )}
              
              <p className="text-sm text-gray-600 mt-4">
                Are you sure you want to change this user's role? This action cannot be undone easily.
              </p>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <button
              onClick={cancelRoleChange}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              onClick={confirmRoleChange}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Confirm Change
            </button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
};

export default RoleManagement;
