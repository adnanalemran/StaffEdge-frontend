import http from '../utils/http';

export interface DailySheet {
  id: number;
  userId: number;
  month: string;
  date: string;
  workingHours: string;
  taskDescription: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role?: string;
    designation?: string;
  };
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role?: string;
  designation?: string;
  status: string;
}

export interface TimeSheetFormData {
  userId: number;
  month: string;
  date: string;
  workingHours: string;
  taskDescription: string;
}

// API functions
export const timeSheetApi = {
  // Get all time sheets
  getTimeSheets: async (): Promise<DailySheet[]> => {
    const response = await http.get('/timeSheet');
    return response.data || [];
  },

  // Get users
  getUsers: async (): Promise<User[]> => {
    const response = await http.get('/user');
    return response.data || [];
  },

  // Create time sheet
  createTimeSheet: async (data: TimeSheetFormData): Promise<DailySheet> => {
    const response = await http.post('/timeSheet/', data);
    return response.data;
  },

  // Update time sheet
  updateTimeSheet: async (id: number, data: Partial<DailySheet>): Promise<DailySheet> => {
    const response = await http.put(`/timeSheet/${id}`, data);
    return response.data;
  },

  // Delete time sheet
  deleteTimeSheet: async (id: number): Promise<void> => {
    await http.delete(`/timeSheet/${id}`);
  },
};
