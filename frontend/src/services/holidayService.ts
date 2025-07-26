import http from '../utils/http';

export interface Holiday {
  id: number;
  name: string;
  date: string;
  description?: string;
  isActive: boolean;
  isRecurring: boolean;
  type?: string;
  createdDate: string;
  lastUpdated: string;
}

export interface CreateHoliday {
  name: string;
  date: string;
  description?: string;
  isRecurring: boolean;
  type?: string;
}

export interface UpdateHoliday {
  name: string;
  date: string;
  description?: string;
  isActive: boolean;
  isRecurring: boolean;
  type?: string;
}

export interface HolidayStatus {
  isActive: boolean;
}

export const holidayService = {
  // Get all holidays
  getAllHolidays: async (): Promise<Holiday[]> => {
    const response = await http.get('/api/holiday');
    return response.data;
  },

  // Get active holidays only
  getActiveHolidays: async (): Promise<Holiday[]> => {
    const response = await http.get('/api/holiday/active');
    return response.data;
  },

  // Get holiday by ID
  getHolidayById: async (id: number): Promise<Holiday> => {
    const response = await http.get(`/api/holiday/${id}`);
    return response.data;
  },

  // Get holidays by date range
  getHolidaysByDateRange: async (startDate: string, endDate: string): Promise<Holiday[]> => {
    const response = await http.get(`/api/holiday/daterange?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  },

  // Get holidays by type
  getHolidaysByType: async (type: string): Promise<Holiday[]> => {
    const response = await http.get(`/api/holiday/type/${type}`);
    return response.data;
  },

  // Create new holiday
  createHoliday: async (holiday: CreateHoliday): Promise<Holiday> => {
    const response = await http.post('/api/holiday', holiday);
    return response.data;
  },

  // Update existing holiday
  updateHoliday: async (id: number, holiday: UpdateHoliday): Promise<Holiday> => {
    const response = await http.put(`/api/holiday/${id}`, holiday);
    return response.data;
  },

  // Delete holiday
  deleteHoliday: async (id: number): Promise<void> => {
    await http.delete(`/api/holiday/${id}`);
  },

  // Toggle holiday status (activate/deactivate)
  toggleHolidayStatus: async (id: number, isActive: boolean): Promise<void> => {
    await http.patch(`/api/holiday/${id}/status`, { isActive });
  },

  // Check if holiday exists
  holidayExists: async (date: string, name: string): Promise<boolean> => {
    const response = await http.get(`/api/holiday/exists?date=${date}&name=${encodeURIComponent(name)}`);
    return response.data.exists;
  },
};
