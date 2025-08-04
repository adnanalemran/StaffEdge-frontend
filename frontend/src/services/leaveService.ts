import http from '../utils/http';

export interface Leave {
  id: number;
  name: string;
  description?: string;
  allowedDays: number;
  isActive: boolean;
  isCarryForward: boolean;
  maxCarryForwardDays: number;
  color?: string;
  createdDate: string;
  lastUpdated: string;
}

export interface CreateLeave {
  name: string;
  description?: string;
  allowedDays: number;
  isCarryForward: boolean;
  maxCarryForwardDays: number;
  color?: string;
}

export interface UpdateLeave {
  name: string;
  description?: string;
  allowedDays: number;
  isActive: boolean;
  isCarryForward: boolean;
  maxCarryForwardDays: number;
  color?: string;
}

export interface LeaveStatus {
  isActive: boolean;
}

export const leaveService = {
  // Get all leave categories
  getAllLeaves: async (): Promise<Leave[]> => {
    const response = await http.get('/leave');
    return response.data;
  },

  // Get active leave categories only
  getActiveLeaves: async (): Promise<Leave[]> => {
    const response = await http.get('/leave/active');
    return response.data;
  },

  // Get leave category by ID
  getLeaveById: async (id: number): Promise<Leave> => {
    const response = await http.get(`/leave/${id}`);
    return response.data;
  },

  // Create new leave category
  createLeave: async (leave: CreateLeave): Promise<Leave> => {
    const response = await http.post('/leave', leave);
    return response.data;
  },

  // Update existing leave category
  updateLeave: async (id: number, leave: UpdateLeave): Promise<Leave> => {
    const response = await http.put(`/leave/${id}`, leave);
    return response.data;
  },

  // Delete leave category
  deleteLeave: async (id: number): Promise<void> => {
    await http.delete(`/leave/${id}`);
  },

  // Toggle leave category status (activate/deactivate)
  toggleLeaveStatus: async (id: number, isActive: boolean): Promise<void> => {
    await http.patch(`/leave/${id}/status`, { isActive });
  },

  // Check if leave category exists
  leaveExists: async (name: string): Promise<boolean> => {
    const response = await http.get(`/leave/exists?name=${encodeURIComponent(name)}`);
    return response.data.exists;
  }
};
