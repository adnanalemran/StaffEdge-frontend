import http from '../utils/http';

export interface UserRoleData {
  id: number;
  email: string;
  name: string;
  userRole: number;
  createdDate: string;
}

export interface UserWithRoleDetailsData {
  id: number;
  email: string;
  name: string;
  photoURL: string;
  gender: string;
  bio: string;
  userRole: number;
  roleName: string;
  createdDate: string;
  lastUpdated: string;
}

export interface RoleData {
  roleId: number;
  roleName: string;
  description: string;
}

export interface ChangeUserRoleRequest {
  userId: number;
  newRole: number;
}

export interface BulkRoleChangeRequest {
  userIds: number[];
  newRole: number;
}

export interface RoleChangeResponse {
  success: boolean;
  message: string;
  updatedUsers: UserRoleData[];
  errors: string[];
}

export const roleManagementService = {
  // Get all users with their roles
  getAllUsersWithRoles: async (): Promise<UserWithRoleDetailsData[]> => {
    const response = await http.get('/rolemanagement/getallusers');
    return response.data;
  },

  // Get user by ID
  getUserById: async (userId: number): Promise<UserWithRoleDetailsData> => {
    const response = await http.get(`/rolemanagement/getuser/${userId}`);
    return response.data;
  },

  // Change user role
  changeUserRole: async (request: ChangeUserRoleRequest): Promise<RoleChangeResponse> => {
    const response = await http.post('/rolemanagement/changerole', request);
    return response.data;
  },

  // Bulk change user roles
  bulkChangeUserRoles: async (request: BulkRoleChangeRequest): Promise<RoleChangeResponse> => {
    const response = await http.post('/rolemanagement/bulkchangeroles', request);
    return response.data;
  },

  // Get users by role
  getUsersByRole: async (role: number): Promise<UserRoleData[]> => {
    const response = await http.get(`/rolemanagement/getbyrole/${role}`);
    return response.data;
  },

  // Get role statistics
  getRoleStatistics: async (): Promise<Record<string, number>> => {
    const response = await http.get('/rolemanagement/statistics');
    return response.data;
  },

  // Get available roles
  getAvailableRoles: async (): Promise<RoleData[]> => {
    const response = await http.get('/rolemanagement/availableroles');
    return response.data;
  },

  // Search users
  searchUsers: async (searchTerm: string = ''): Promise<UserWithRoleDetailsData[]> => {
    const response = await http.get(`/rolemanagement/search?searchTerm=${encodeURIComponent(searchTerm)}`);
    return response.data;
  },

  // Get current user's role
  getMyRole: async (): Promise<UserWithRoleDetailsData> => {
    const response = await http.get('/rolemanagement/myrole');
    return response.data;
  }
};

// Helper function to get role name by ID
export const getRoleName = (roleId: number): string => {
  switch (roleId) {
    case 1:
      return 'Administrator';
    case 2:
      return 'User';
    case 3:
      return 'Guest';
    default:
      return 'Unknown';
  }
};

// Helper function to get role color
export const getRoleColor = (roleId: number): string => {
  switch (roleId) {
    case 1:
      return 'bg-red-100 text-red-800';
    case 2:
      return 'bg-blue-100 text-blue-800';
    case 3:
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};
