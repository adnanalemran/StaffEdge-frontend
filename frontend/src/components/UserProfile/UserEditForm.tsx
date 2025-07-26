import React, { useState, useEffect } from 'react';
import { useUserProfile } from '../../hooks/useUserProfile';
import Button from '../ui/button/Button';
import Input from '../form/input/InputField';
import Label from '../form/Label';
import UserAvatar from '../ui/UserAvatar';

interface UserEditFormData {
  email: string;
  name: string;
  photoURL: string;
  gender: string;
  bio?: string;
}

interface UserEditFormProps {
  userId?: number;
  onSave?: (success: boolean) => void;
  onCancel?: () => void;
}

const UserEditForm: React.FC<UserEditFormProps> = ({ 
  userId, 
  onSave, 
  onCancel 
}) => {
  const { profileData, loading, error, updateProfile } = useUserProfile(userId);
  
  const [formData, setFormData] = useState<UserEditFormData>({
    email: '',
    name: '',
    photoURL: '',
    gender: '',
    bio: '',
  });

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);

  // Initialize form data when profile data loads
  useEffect(() => {
    if (profileData) {
      setFormData({
        email: profileData.email || '',
        name: profileData.name || '',
        photoURL: profileData.photoURL || '',
        gender: profileData.gender || '',
        bio: profileData.bio || '',
      });
    }
  }, [profileData]);

  const handleInputChange = (field: keyof UserEditFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setSaveError(null);
    setSaveSuccess(false);
  };

  const handleImageUpload = async (file: File) => {
    setImageUploading(true);
    setImageUploadError(null);
    
    try {
      // Simple placeholder for image upload - you can integrate with ImgBB or your preferred service
      const formData = new FormData();
      formData.append('image', file);
      
      // For now, just create a local URL
      const imageUrl = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, photoURL: imageUrl }));
    } catch (err) {
      setImageUploadError('Failed to upload image. Please try again.');
      console.error('Image upload failed:', err);
    } finally {
      setImageUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      // Prepare data for API - only include the fields that can be updated
      const updateData: {
        email: string;
        name: string;
        photoURL: string;
        gender: string;
        bio?: string;
      } = {
        email: formData.email,
        name: formData.name,
        photoURL: formData.photoURL,
        gender: formData.gender,
      };

      // Add bio if it exists and is not empty
      if (formData.bio && formData.bio.trim()) {
        updateData.bio = formData.bio;
      }

      const success = await updateProfile(updateData);
      
      if (success) {
        setSaveSuccess(true);
        onSave?.(true);
      } else {
        setSaveError('Failed to update profile. Please try again.');
        onSave?.(false);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setSaveError(errorMessage);
      onSave?.(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form to original data
    if (profileData) {
      setFormData({
        email: profileData.email || '',
        name: profileData.name || '',
        photoURL: profileData.photoURL || '',
        gender: profileData.gender || '',
        bio: profileData.bio || '',
      });
    }
    setSaveError(null);
    setSaveSuccess(false);
    onCancel?.();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading profile...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 border border-red-200 rounded-lg bg-red-50 dark:border-red-800 dark:bg-red-900/10">
        <div className="text-red-600 dark:text-red-400">
          <h3 className="font-semibold mb-2">Error Loading Profile</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 border border-gray-200 rounded-lg dark:border-gray-800">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
          Edit Profile
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Update your personal information
        </p>
      </div>

      {/* Profile Photo Section */}
      <div className="mb-6">
        <Label>Profile Photo</Label>
        <div className="flex items-center gap-4 mt-2">
          <UserAvatar 
            src={formData.photoURL} 
            alt={formData.name || "User"} 
            size="lg"
          />
          <div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleImageUpload(file);
                }
              }}
              className="hidden"
              id="photo-upload"
              disabled={imageUploading}
            />
            <label
              htmlFor="photo-upload"
              className="cursor-pointer inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              {imageUploading ? 'Uploading...' : 'Change Photo'}
            </label>
            {imageUploadError && (
              <p className="text-red-500 text-xs mt-1">{imageUploadError}</p>
            )}
          </div>
        </div>
        
        {/* Manual URL Input */}
        <div className="mt-3">
          <Label>Or enter photo URL</Label>
          <Input
            type="url"
            value={formData.photoURL}
            onChange={(e) => handleInputChange('photoURL', e.target.value)}
            placeholder="https://example.com/photo.jpg"
          />
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <Label>Full Name *</Label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <Label>Email Address *</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="Enter your email address"
          />
        </div>

        <div>
          <Label>Gender</Label>
          <select
            value={formData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <Label>Bio</Label>
          <textarea
            value={formData.bio}
            onChange={(e) => handleInputChange('bio', e.target.value)}
            placeholder="Tell us about yourself..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white resize-none"
          />
        </div>
      </div>

      {/* User Info Display */}
      {profileData && (
        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Account Information
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400">User ID:</span>
              <span className="ml-2 text-gray-800 dark:text-gray-200">#{profileData.id}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Role:</span>
              <span className="ml-2 text-gray-800 dark:text-gray-200">
                {profileData.role === 1 ? 'Admin' : profileData.role === 2 ? 'Employee' : 'Guest'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Status Messages */}
      {saveError && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/10 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400 text-sm">{saveError}</p>
        </div>
      )}

      {saveSuccess && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/10 dark:border-green-800">
          <p className="text-green-600 dark:text-green-400 text-sm">Profile updated successfully!</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mt-6">
        <Button
          variant="outline"
          onClick={handleCancel}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving || !formData.name || !formData.email}
          className="min-w-[100px]"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default UserEditForm;
