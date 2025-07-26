import React, { useState, useEffect, useCallback } from 'react';
import { 
  roleManagementService, 
  UserWithRoleDetailsData, 
  RoleData, 
  getRoleColor 
} from '../../services/roleManagementService';
import DataTable from '../../components/common/DataTable';

const RoleManagement: React.FC = () => {
  const [users, setUsers] = useState<UserWithRoleDetailsData[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserWithRoleDetailsData[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleData[]>([]);
  const [roleStats, setRoleStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [bulkRole, setBulkRole] = useState<number>(2);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const handleSearch = useCallback(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user => 
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.roleName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [searchTerm, users]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, rolesData, statsData] = await Promise.all([
        roleManagementService.getAllUsersWithRoles(),
        roleManagementService.getAvailableRoles(),
        roleManagementService.getRoleStatistics()
      ]);
      
      setUsers(usersData);
      setFilteredUsers(usersData);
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

  const handleBulkRoleChange = async () => {
    if (selectedUsers.length === 0) {
      alert('Please select users to change roles');
      return;
    }

    try {
      const result = await roleManagementService.bulkChangeUserRoles({
        userIds: selectedUsers,
        newRole: bulkRole
      });

      if (result.success) {
        alert(result.message);
        setSelectedUsers([]);
        setShowBulkModal(false);
        await loadData(); // Refresh data
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error('Error changing user roles:', error);
      alert('Failed to change user roles');
    }
  };

  const toggleUserSelection = (userId: number) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const selectAllUsers = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  // Define table columns
  const tableColumns = [
    {
      key: 'checkbox',
      header: (
        <input
          type="checkbox"
          checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
          onChange={selectAllUsers}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
        />
      ),
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <input
          type="checkbox"
          checked={selectedUsers.includes(user.id)}
          onChange={() => toggleUserSelection(user.id)}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
        />
      )
    },
    {
      key: 'user',
      header: 'User',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 flex-shrink-0">
            {user.photoURL ? (
              <img className="h-12 w-12 rounded-full object-cover border-2 border-gray-200" src={user.photoURL} alt="" />
            ) : (
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center border-2 border-white shadow-lg">
                <span className="text-lg font-semibold text-white">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            )}
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-900">{user.name || 'N/A'}</div>
            <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full inline-block">ID: {user.id}</div>
          </div>
        </div>
      )
    },
    {
      key: 'email',
      header: 'Email',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <div className="text-sm text-gray-900 font-medium">{user.email}</div>
      )
    },
    {
      key: 'role',
      header: 'Role',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.userRole)} shadow-sm`}>
          {user.userRole === 1 && (
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.661 2.237a.531.531 0 01.678 0 11.947 11.947 0 007.078 2.749.5.5 0 01.479.425c.069.52.104 1.05.104 1.589 0 5.162-3.26 9.563-7.834 11.256a.48.48 0 01-.332 0C5.26 16.564 2 12.162 2 7c0-.539.035-1.07.104-1.589a.5.5 0 01.48-.425 11.947 11.947 0 007.077-2.749z" clipRule="evenodd" />
            </svg>
          )}
          {user.roleName}
        </span>
      )
    },
    {
      key: 'createdDate',
      header: 'Created Date',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <div className="flex flex-col">
          <span className="text-sm text-gray-500">{new Date(user.createdDate).toLocaleDateString()}</span>
          <span className="text-xs text-gray-400">{new Date(user.createdDate).toLocaleTimeString()}</span>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_: unknown, user: UserWithRoleDetailsData) => (
        <select
          value={user.userRole}
          onChange={(e) => handleRoleChange(user.id, parseInt(e.target.value))}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white hover:border-gray-400 transition-colors"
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
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                Role Management
              </h1>
              <p className="text-lg text-gray-600">Manage user roles and permissions across your organization</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200">
                <span className="text-sm text-gray-500">Total Users:</span>
                <span className="text-lg font-semibold text-gray-900 ml-2">{users.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {Object.entries(roleStats).map(([roleName, count]) => (
            <div key={roleName} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    roleName === 'Administrator' ? 'bg-gradient-to-br from-red-100 to-red-50 border-2 border-red-200' :
                    roleName === 'User' ? 'bg-gradient-to-br from-blue-100 to-blue-50 border-2 border-blue-200' : 
                    'bg-gradient-to-br from-gray-100 to-gray-50 border-2 border-gray-200'
                  }`}>
                    {roleName === 'Administrator' ? (
                      <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    ) : roleName === 'User' ? (
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{roleName}</h3>
                    <p className="text-sm text-gray-500">Active users</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-gray-900">{count}</div>
                  <div className="text-xs text-gray-500">total</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Search and Actions */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-8">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div className="flex-1 max-w-2xl">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Search users by name, email, or role..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowBulkModal(true)}
                  disabled={selectedUsers.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                  </svg>
                  Bulk Change ({selectedUsers.length})
                </button>
                <button
                  onClick={() => loadData()}
                  className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Enhanced Users Table */}
          <DataTable<UserWithRoleDetailsData>
            columns={tableColumns}
            data={filteredUsers}
            loading={loading}
            emptyMessage="No users found. Try adjusting your search criteria or add new users to the system."
            className="min-h-[400px]"
            pagination={true}
            pageSize={10}
            showSerialNumber={true}
            pageSizeOptions={[5, 10, 25, 50]}
            showPaginationInfo={true}
          />
        </div>

        {/* Enhanced Bulk Change Modal */}
        {showBulkModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">Bulk Role Change</h3>
                  </div>
                  <button
                    onClick={() => setShowBulkModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="mb-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-sm text-blue-800">
                        You are about to change the role for <span className="font-semibold">{selectedUsers.length}</span> user(s).
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Select New Role
                    </label>
                    <select
                      value={bulkRole}
                      onChange={(e) => setBulkRole(parseInt(e.target.value))}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                      {availableRoles.map((role) => (
                        <option key={role.roleId} value={role.roleId}>
                          {role.roleName} - {role.description}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowBulkModal(false)}
                    className="px-6 py-3 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBulkRoleChange}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    Change Roles
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleManagement;
