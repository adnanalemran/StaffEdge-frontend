import http from '../utils/http';

export interface WorkingDayData {
  id: number;
  dayOfWeek: string;
  isWorkingDay: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkingDayResponse {
  statusCode: number;
  message: string;
  data: {
    workingDays: WorkingDayData[];
    selectedWorkingDays: string[];
  };
}

export interface UpdateWorkingDaysRequest {
  workingDays: string[];
}

export interface ApiResponse<T = unknown> {
  statusCode: number;
  message: string;
  data: T;
}

export const workingDayService = {
  // Get all working days configuration
  getWorkingDays: async (): Promise<WorkingDayResponse> => {
    const response = await http.get('/workingday/getworkingdays');
    return response.data;
  },

  // Update working days configuration
  updateWorkingDays: async (workingDays: string[]): Promise<ApiResponse<string[]>> => {
    const response = await http.post('/workingday/updateworkingdays', {
      workingDays: workingDays
    });
    return response.data;
  },

  // Initialize default working days (Monday to Friday)
  initializeWorkingDays: async (): Promise<ApiResponse<string>> => {
    const response = await http.post('/workingday/initialize');
    return response.data;
  },

  // Get all working days (admin only)
  getAllWorkingDays: async (): Promise<ApiResponse<WorkingDayData[]>> => {
    const response = await http.get('/workingday/getall');
    return response.data;
  },

  // Get working day by ID
  getWorkingDayById: async (id: number): Promise<ApiResponse<WorkingDayData>> => {
    const response = await http.get(`/workingday/getbyid/${id}`);
    return response.data;
  },

  // Update specific working day
  updateWorkingDay: async (id: number, workingDay: Partial<WorkingDayData>): Promise<ApiResponse<WorkingDayData>> => {
    const response = await http.put(`/workingday/update/${id}`, workingDay);
    return response.data;
  },

  // Delete working day
  deleteWorkingDay: async (id: number): Promise<ApiResponse<string>> => {
    const response = await http.delete(`/workingday/delete/${id}`);
    return response.data;
  }
};
