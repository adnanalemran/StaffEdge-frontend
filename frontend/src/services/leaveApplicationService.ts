import axios from 'axios';

const API_BASE_URL = 'http://localhost:5059/api';

export interface LeaveApplication {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  leaveId: number;
  leaveName: string;
  leaveColor?: string;
  startDate: string;
  endDate: string;
  daysRequested: number;
  reason?: string;
  attachmentUrl?: string;
  status: LeaveApplicationStatusEnum;
  adminComments?: string;
  approvedByUserId?: number;
  approvedByUserName?: string;
  approvedDate?: string;
  createdDate: string;
  lastUpdated: string;
}

export interface CreateLeaveApplication {
  leaveId: number;
  startDate: string;
  endDate: string;
  reason?: string;
  attachmentUrl?: string;
}

export interface UpdateLeaveApplication {
  leaveId: number;
  startDate: string;
  endDate: string;
  reason?: string;
  attachmentUrl?: string;
}

export interface ApproveLeaveApplication {
  status: LeaveApplicationStatusEnum;
  adminComments?: string;
}

export enum LeaveApplicationStatusEnum {
  Pending = 0,
  Approved = 1,
  Rejected = 2,
  Cancelled = 3
}

export interface LeaveApplicationStatusResponse {
  id: number;
  status: LeaveApplicationStatusEnum;
  adminComments?: string;
  approvedDate?: string;
  approvedByUserName?: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const leaveApplicationService = {
  // Employee endpoints
  async getMyLeaveApplications(): Promise<LeaveApplication[]> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication/my-applications`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async getLeaveApplicationById(id: number): Promise<LeaveApplication> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication/${id}`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async createLeaveApplication(data: CreateLeaveApplication): Promise<LeaveApplication> {
    const response = await axios.post(`${API_BASE_URL}/LeaveApplication`, data, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async updateLeaveApplication(id: number, data: UpdateLeaveApplication): Promise<LeaveApplication> {
    const response = await axios.put(`${API_BASE_URL}/LeaveApplication/${id}`, data, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async deleteLeaveApplication(id: number): Promise<void> {
    await axios.delete(`${API_BASE_URL}/LeaveApplication/${id}`, {
      headers: getAuthHeaders()
    });
  },

  async getRemainingLeaveDays(leaveId: number, year: number = new Date().getFullYear()): Promise<number> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication/remaining-days/${leaveId}?year=${year}`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async canApplyForLeave(data: CreateLeaveApplication): Promise<boolean> {
    const response = await axios.post(`${API_BASE_URL}/LeaveApplication/can-apply`, data, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  // Admin endpoints
  async getAllLeaveApplications(): Promise<LeaveApplication[]> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async getUserLeaveApplications(userId: number): Promise<LeaveApplication[]> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication/user/${userId}`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async getPendingLeaveApplications(): Promise<LeaveApplication[]> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication/pending`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async approveLeaveApplication(id: number, data: ApproveLeaveApplication): Promise<LeaveApplicationStatusResponse> {
    const response = await axios.put(`${API_BASE_URL}/LeaveApplication/${id}/status`, data, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async getLeaveApplicationsByStatus(status: LeaveApplicationStatusEnum): Promise<LeaveApplication[]> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication/status/${status}`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  },

  async getLeaveApplicationsByDateRange(startDate: string, endDate: string): Promise<LeaveApplication[]> {
    const response = await axios.get(`${API_BASE_URL}/LeaveApplication/date-range?startDate=${startDate}&endDate=${endDate}`, {
      headers: getAuthHeaders()
    });
    return response.data.result;
  }
};
