import http from '../utils/http';

export interface UserProfileData {
  id: number;
  email: string;
  name: string;
  photoURL: string;
  gender: string;
  bio: string | null;
  role: number;
  token: string;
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

  // Update user profile
  updateUserProfile: async (userId: number, userData: Partial<UserProfileData>): Promise<UserProfileResponse> => {
    const response = await http.put(`/user/update/${userId}`, userData);
    return response.data;
  },

  // Upload profile image (if needed)
  uploadProfileImage: async (userId: number, imageFile: File): Promise<UserProfileResponse> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const response = await http.post(`/user/upload-image/${userId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
