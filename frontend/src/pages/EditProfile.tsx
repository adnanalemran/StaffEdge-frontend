import React from 'react';
import { useNavigate, useParams } from 'react-router';
import PageBreadcrumb from '../components/common/PageBreadCrumb';
import PageMeta from '../components/common/PageMeta';
import UserEditForm from '../components/UserProfile/UserEditForm';
import useAuth from '../hooks/useAuth';

const EditProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId?: string }>();
  const { user } = useAuth();

  // Convert userId to number if provided, otherwise use current user's ID
  const targetUserId = userId ? parseInt(userId, 10) : user?.id;

  const handleSaveSuccess = (success: boolean) => {
    if (success) {
      // Navigate back to profile page after successful save
      setTimeout(() => {
        navigate('/profile');
      }, 1500);
    }
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  return (
    <>
      <PageMeta
        title="Edit Profile | TailAdmin - React Admin Dashboard"
        description="Edit your profile information and preferences"
      />
      <PageBreadcrumb pageTitle="Edit Profile" />
      
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <UserEditForm
          userId={targetUserId}
          onSave={handleSaveSuccess}
          onCancel={handleCancel}
        />
      </div>
    </>
  );
};

export default EditProfilePage;
