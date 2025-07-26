import http from '../utils/http';

// Enums
export enum Category {
  Absent = 1,
  Present = 2,
  Leave = 3,
  Sick = 4,
  Vacation = 5,
  Training = 6,
  Meeting = 7,
  Remote = 8
}

export enum TimesheetStatus {
  Draft = 1,
  Submitted = 2,
  Approved = 3,
  Rejected = 4,
  Revised = 5
}

// Interfaces
export interface UserSummary {
  userId: number;
  userName: string;
  totalHours: number;
  overtimeHours: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
}

export interface MonthlySummaryData {
  userId: number;
  month: string;
  year: number;
  monthNumber: number;
  totalHours: number;
  overtimeHours: number;
  regularHours: number;
}

export interface DateFilterResponse {
  date: string;
  dateDisplay: string;
  userId?: number;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName: string | null;
  isWorkingDay: boolean;
  totalRecords: number;
  totalHours: number;
  overtimeHours: number;
  timesheets: TimesheetData[];
}

export interface TimesheetData {
  id: number;
  date: string;
  workingHours: number;
  overtimeHours: number;
  task: string;
  comment: string;
  category: Category;
  userId: number;
  user?: UserSummary | null;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName: string | null;
  checkInTime: string | null;
  checkOutTime: string | null;
  breakStartTime: string | null;
  breakEndTime: string | null;
  breakHours: number;
  workLocation: string | null;
  ipAddress: string | null;
  status: TimesheetStatus;
  approvedBy: number | null;
  approvedDate: string | null;
  approvalComment: string | null;
  createdDate: string;
  updatedDate: string | null;
}

export interface CreateTimesheetRequest {
  date: string;
  workingHours: number;
  task: string;
  comment?: string;
  category: Category;
  checkInTime?: string;
  checkOutTime?: string;
  breakStartTime?: string;
  breakEndTime?: string;
  workLocation?: string;
}

export interface UpdateTimesheetRequest extends CreateTimesheetRequest {
  id: number;
}

export interface TimesheetApprovalRequest {
  timesheetId: number;
  status: TimesheetStatus;
  approvalComment?: string;
}

export interface BulkTimesheetApprovalRequest {
  timesheetIds: number[];
  status: TimesheetStatus;
  approvalComment?: string;
}

export interface CategoryOption {
  value: number;
  name: string;
}

export interface StatusOption {
  value: number;
  name: string;
}

export interface WeekendHolidayInfo {
  date: string;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName: string | null;
  isWorkingDay: boolean;
}

export interface HourCalculation {
  workingHours: number;
  overtimeHours: number;
  regularHours: number;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName: string | null;
  breakHours: number;
}

export interface TimesheetSummary {
  month: string;
  year: number;
  monthNumber: number;
  totalHours: number;
  overtimeHours: number;
  regularHours: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  timesheets: TimesheetData[];
}

export interface FilterByDateRangeResponse {
  startDate: string;
  endDate: string;
  dateRange: string;
  totalDays: number;
  userId?: number;
  totalHours: number;
  overtimeHours: number;
  regularHours: number;
  totalRecords: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  userSummaries?: UserSummary[];
  timesheets: TimesheetData[];
}

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export interface TimesheetReport extends TimesheetData {
  categoryName: string;
}

export interface ReportSummary {
  totalHours: number;
  overtimeHours: number;
  workingDays: number;
  averageHoursPerDay: number;
}

// Add Status alias for TimesheetStatus for backward compatibility
export const Status = TimesheetStatus;

export const timesheetService = {
  // Utility endpoints (no auth required)
  getCategories: async (): Promise<ApiResponse<CategoryOption[]>> => {
    const response = await http.get('/api/timesheet/getcategories');
    return response.data;
  },

  getStatuses: async (): Promise<ApiResponse<StatusOption[]>> => {
    const response = await http.get('/api/timesheet/getstatuses');
    return response.data;
  },

  checkWeekendHoliday: async (date: string): Promise<ApiResponse<WeekendHolidayInfo>> => {
    const response = await http.get(`/api/timesheet/checkweekendholiday/${date}`);
    return response.data;
  },

  calculateHours: async (
    date: string,
    checkIn?: string,
    checkOut?: string,
    breakStart?: string,
    breakEnd?: string
  ): Promise<ApiResponse<HourCalculation>> => {
    const params = new URLSearchParams({ date });
    if (checkIn) params.append('checkIn', checkIn);
    if (checkOut) params.append('checkOut', checkOut);
    if (breakStart) params.append('breakStart', breakStart);
    if (breakEnd) params.append('breakEnd', breakEnd);

    const response = await http.get(`/api/timesheet/calculatehours?${params.toString()}`);
    return response.data;
  },

  // Main CRUD operations
  getAllTimesheets: async (): Promise<ApiResponse<TimesheetData[]>> => {
    const response = await http.get('/api/timesheet/getall');
    return response.data;
  },

  getTimesheetById: async (id: number): Promise<ApiResponse<TimesheetData>> => {
    const response = await http.get(`/api/timesheet/getbyid/${id}`);
    return response.data;
  },

  getByUserId: async (): Promise<ApiResponse<TimesheetData[]>> => {
    const response = await http.get('/api/timesheet/getbyuserid');
    return response.data;
  },

  createTimesheet: async (data: CreateTimesheetRequest): Promise<ApiResponse<TimesheetData>> => {
    const response = await http.post('/api/timesheet/create', data);
    return response.data;
  },

  updateTimesheet: async (id: number, data: CreateTimesheetRequest): Promise<ApiResponse<TimesheetData>> => {
    const response = await http.put(`/api/timesheet/update/${id}`, data);
    return response.data;
  },

  deleteTimesheet: async (id: number): Promise<ApiResponse<void>> => {
    const response = await http.delete(`/api/timesheet/delete/${id}`);
    return response.data;
  },

  // TimeSheet Module endpoints
  getCurrentMonth: async (): Promise<ApiResponse<TimesheetSummary>> => {
    const response = await http.get('/api/timesheet/currentmonth');
    return response.data;
  },

  filterByUser: async (userId: number, month?: number, year?: number): Promise<ApiResponse<TimesheetSummary>> => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    
    const url = params.toString() 
      ? `/api/timesheet/filterbyuser/${userId}?${params.toString()}`
      : `/api/timesheet/filterbyuser/${userId}`;
    
    const response = await http.get(url);
    return response.data;
  },

  filterByMonth: async (year: number, month: number, userId?: number): Promise<ApiResponse<TimesheetSummary>> => {
    const params = userId ? `?userId=${userId}` : '';
    const response = await http.get(`/api/timesheet/filterbymonth/${year}/${month}${params}`);
    return response.data;
  },

  filterByDateRange: async (
    startDate: string,
    endDate: string,
    userId?: number
  ): Promise<ApiResponse<FilterByDateRangeResponse>> => {
    const params = new URLSearchParams({ startDate, endDate });
    if (userId) params.append('userId', userId.toString());
    
    const response = await http.get(`/api/timesheet/filterbydaterange?${params.toString()}`);
    return response.data;
  },

  filterBySpecificDate: async (date: string, userId?: number): Promise<ApiResponse<DateFilterResponse>> => {
    const params = userId ? `?userId=${userId}` : '';
    const response = await http.get(`/api/timesheet/filterbyspecificdate/${date}${params}`);
    return response.data;
  },

  // Advanced filtering
  getByDateRange: async (startDate: string, endDate: string): Promise<ApiResponse<TimesheetData[]>> => {
    const response = await http.get(`/api/timesheet/getbydaterange?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  },

  getByCategory: async (category: Category): Promise<ApiResponse<TimesheetData[]>> => {
    const response = await http.get(`/api/timesheet/getbycategory?category=${category}`);
    return response.data;
  },

  getByStatus: async (status: TimesheetStatus): Promise<ApiResponse<TimesheetData[]>> => {
    const response = await http.get(`/api/timesheet/getbystatus?status=${status}`);
    return response.data;
  },

  // Admin/Manager endpoints
  getSummary: async (userId: number, year: number, month: number): Promise<ApiResponse<MonthlySummaryData>> => {
    const response = await http.get(`/api/timesheet/getsummary/${userId}/${year}/${month}`);
    return response.data;
  },

  approveTimesheet: async (data: TimesheetApprovalRequest): Promise<ApiResponse<void>> => {
    const response = await http.post('/api/timesheet/approve', data);
    return response.data;
  },

  rejectTimesheet: async (data: TimesheetApprovalRequest): Promise<ApiResponse<void>> => {
    const response = await http.post('/api/timesheet/reject', data);
    return response.data;
  },

  bulkApprove: async (data: BulkTimesheetApprovalRequest): Promise<ApiResponse<void>> => {
    const response = await http.post('/api/timesheet/bulkapprove', data);
    return response.data;
  },

  // Report endpoints
  getTimesheetReports: async (startDate: string, endDate: string): Promise<ApiResponse<TimesheetReport[]>> => {
    const response = await http.get(`/api/timesheet/getall?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  },

  getTimesheetSummary: async (startDate: string, endDate: string): Promise<ApiResponse<ReportSummary>> => {
    const response = await http.get(`/api/timesheet/summary?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  },

  exportTimesheetData: async (startDate: string, endDate: string): Promise<void> => {
    const response = await http.get(`/api/timesheet/export?startDate=${startDate}&endDate=${endDate}`, {
      responseType: 'blob'
    });
    
    // Create blob and download
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `timesheet-report-${startDate}-to-${endDate}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
