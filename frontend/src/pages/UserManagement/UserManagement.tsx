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
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import toast from 'react-hot-toast';
import { Link } from 'react-router';

const UserManagement: React.FC = () => {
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
        toast.success('User role updated successfully');
        await loadData(); // Refresh data
      } else {
        toast.error(result.message);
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
       
       <Link to={`/user-profile/${user.id}`}  >
       <div className="flex items-center gap-3 cursor-pointer hover:text-green-500">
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
          <div className="flex-1 cursor-pointer">
            <Label>
              {user.name || 'N/A'}
            </Label>
            <Label className='text-xs'>
              {user.email}
            </Label>

          </div>
        </div>
      </Link>
      )
    },
    {
      key: 'role',
      header: 'Role',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${user.userRole === 1 ? 'bg-green-100 text-green-800' :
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
    }, {
      key: 'gender',
      header: 'Gender',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <span className="text-sm text-gray-500">
          {user.gender || 'N/A'}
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
    <div className='bg-white p-4'>
      <PageMeta title="User Management" description="Admin User Management Page" />
      <PageBreadcrumb pageTitle="User Management" />

    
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
        <DataTable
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

  );
};

export default UserManagement;
