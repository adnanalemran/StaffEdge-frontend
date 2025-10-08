import http from '../utils/http';
import { User } from '../types/user';

// Using User type directly instead of extending
export type UserProfileData = User;

export interface UserUpdateRequest {
  email: string;
  password: string;
  name?: string;
  photoURL?: string;
  gender?: string;
  bio?: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  alternatePhone?: string;
  address?: string;
  nationality?: string;
  nidOrPassport?: string;
  maritalStatus?: number;
  bloodGroup?: string;
  jobTitle?: string;
  department?: string;
  officeLocation?: string;
  hireDate?: string;
  probationEndDate?: string;
  employmentType?: number;
  salary?: number;
  workShift?: string;
  supervisorId?: number;
  bankName?: string;
  bankAccountNumber?: string;
  bankBranch?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyRelation?: string;
  userRole?: number;
}

export interface UserProfileResponse {
  statusCode: number;
  message: string;
  data: UserProfileData;
}

export const userProfileService = {
  
  // Get user profile by ID
  getUserById: async (userId: number): Promise<UserProfileResponse> => {
    const response = await http.get(`/user/getbyid/${userId}`);
    return response.data;
  },

  // Get current user profile
  getCurrentUser: async (): Promise<UserProfileResponse> => {
       const response = await http.get(`User/GetMe`);
    return response.data;
  },

  // Update user profile
  updateUserProfile: async (userId: number, userData: UserUpdateRequest): Promise<UserProfileResponse> => {
    const response = await http.put(`/user/update/${userId}`, userData);
    return response.data;
  },

  // Delete user
  deleteUser: async (userId: number): Promise<{ statusCode: number; message: string }> => {
    const response = await http.delete(`/user/delete/${userId}`);
    return response.data;
  }
};
