import { useState, useEffect } from 'react';
import { userProfileService, UserProfileData, UserUpdateRequest } from '../services/userProfileService';
import useAuth from './useAuth';

export interface UseUserProfileReturn {
  profileData: UserProfileData | null;
  loading: boolean;
  error: string | null;
  refetchProfile: () => Promise<void>;
  updateProfile: (data: UserUpdateRequest) => Promise<boolean>;
}

export const useUserProfile = (userId?: number): UseUserProfileReturn => {
  const [profileData, setProfileData] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Use provided userId or fallback to authenticated user's ID
  const targetUserId = userId || user?.id;

  const fetchProfile = async () => {
    if (!targetUserId) {
      setError('No user ID available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await userProfileService.getUserById(targetUserId);
      
      if (response.statusCode === 200) {
        setProfileData(response.data);
      } else {
        setError(response.message || 'Failed to fetch profile');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while fetching profile';
      setError(errorMessage);
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: UserUpdateRequest): Promise<boolean> => {
    if (!targetUserId) {
      setError('No user ID available for update');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await userProfileService.updateUserProfile(targetUserId, data);
      
      if (response.statusCode === 200) {
        setProfileData(response.data);
        return true;
      } else {
        setError(response.message || 'Failed to update profile');
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while updating profile';
      setError(errorMessage);
      console.error('Profile update error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!targetUserId) {
        setError('No user ID available');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await userProfileService.getUserById(targetUserId);
        
        if (response.statusCode === 200) {
          setProfileData(response.data);
        } else {
          setError(response.message || 'Failed to fetch profile');
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred while fetching profile';
        setError(errorMessage);
        console.error('Profile fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (targetUserId) {
      fetchProfileData();
    }
  }, [targetUserId]);

  return {
    profileData,
    loading,
    error,
    refetchProfile: fetchProfile,
    updateProfile,
  };
};
