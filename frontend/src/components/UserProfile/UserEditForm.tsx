import React, { useState, useEffect } from 'react';
import { useUserProfile } from '../../hooks/useUserProfile';
import Button from '../ui/button/Button';
import Input from '../form/input/InputField';
import Label from '../form/Label';
import useAuth from "../../hooks/useAuth";
import { Role, EmploymentType, MaritalStatus } from "../../types/user";
import { userProfileService, UserUpdateRequest } from "../../services/userProfileService";

interface UserEditFormProps {
  onSave?: (success: boolean) => void;
  onCancel?: () => void;
}

const UserEditForm: React.FC<UserEditFormProps> = ({ 
  onSave, 
  onCancel 
}) => {
  const { user, storeUser } = useAuth() || {};
  const { profileData, loading, error } = useUserProfile();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<UserUpdateRequest>({
    email: "",
    password: "temp123456", // Temporary password for backend requirement
    name: "",
    gender: "",
    bio: "",
    photoURL: "",
    dateOfBirth: "",
    phoneNumber: "",
    alternatePhone: "",
    address: "",
    nationality: "",
    nidOrPassport: "",
    maritalStatus: undefined,
    bloodGroup: "",
    jobTitle: "",
    department: "",
    officeLocation: "",
    hireDate: "",
    probationEndDate: "",
    employmentType: undefined,
    salary: undefined,
    workShift: "",
    supervisorId: undefined,
    bankName: "",
    bankAccountNumber: "",
    bankBranch: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyRelation: "",
    userRole: undefined,
  });

  const displayData = profileData || user;

  // Initialize form data when profile data loads
  useEffect(() => {
    if (displayData) {
      setFormData({
        email: displayData.email || "",
        password: "temp123456", // Temporary password for backend requirement
        name: displayData.name || "",
        gender: displayData.gender || "",
        bio: displayData.bio || "",
        photoURL: displayData.photoURL || "",
        dateOfBirth: displayData.dateOfBirth ? new Date(displayData.dateOfBirth).toISOString().split('T')[0] : "",
        phoneNumber: displayData.phoneNumber || "",
        alternatePhone: displayData.alternatePhone || "",
        address: displayData.address || "",
        nationality: displayData.nationality || "",
        nidOrPassport: displayData.nidOrPassport || "",
        maritalStatus: displayData.maritalStatus,
        bloodGroup: displayData.bloodGroup || "",
        jobTitle: displayData.jobTitle || "",
        department: displayData.department || "",
        officeLocation: displayData.officeLocation || "",
        hireDate: displayData.hireDate ? new Date(displayData.hireDate).toISOString().split('T')[0] : "",
        probationEndDate: displayData.probationEndDate ? new Date(displayData.probationEndDate).toISOString().split('T')[0] : "",
        employmentType: displayData.employmentType,
        salary: displayData.salary,
        workShift: displayData.workShift || "",
        supervisorId: displayData.supervisorId,
        bankName: displayData.bankName || "",
        bankAccountNumber: displayData.bankAccountNumber || "",
        bankBranch: displayData.bankBranch || "",
        emergencyContactName: displayData.emergencyContactName || "",
        emergencyContactPhone: displayData.emergencyContactPhone || "",
        emergencyRelation: displayData.emergencyRelation || "",
        userRole: displayData.role,
      });
    }
  }, [displayData]);

  const handleSave = async () => {
    if (!displayData?.id) return;
    
    setSaving(true);
    try {
      // Transform the form data to match the backend DTO
      const updateData = {
        email: formData.email,
        password: "temp123456", // Backend requires password, but it won't be updated if same
        name: formData.name,
        photoURL: formData.photoURL,
        gender: formData.gender,
        bio: formData.bio,
        dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString() : undefined,
        phoneNumber: formData.phoneNumber,
        alternatePhone: formData.alternatePhone,
        address: formData.address,
        nationality: formData.nationality,
        nidOrPassport: formData.nidOrPassport,
        maritalStatus: formData.maritalStatus,
        bloodGroup: formData.bloodGroup,
        jobTitle: formData.jobTitle,
        department: formData.department,
        officeLocation: formData.officeLocation,
        hireDate: formData.hireDate ? new Date(formData.hireDate).toISOString() : undefined,
        probationEndDate: formData.probationEndDate ? new Date(formData.probationEndDate).toISOString() : undefined,
        employmentType: formData.employmentType,
        salary: formData.salary,
        workShift: formData.workShift,
        supervisorId: formData.supervisorId,
        bankName: formData.bankName,
        bankAccountNumber: formData.bankAccountNumber,
        bankBranch: formData.bankBranch,
        emergencyContactName: formData.emergencyContactName,
        emergencyContactPhone: formData.emergencyContactPhone,
        emergencyRelation: formData.emergencyRelation,
        userRole: displayData.role
      };

      const response = await userProfileService.updateUserProfile(displayData.id, updateData);
      if (response.statusCode === 200) {
        // Update the stored user data
        if (storeUser) {
          storeUser(response.data);
        }
        onSave?.(true);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      onSave?.(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form to original data
    if (displayData) {
      setFormData({
        email: displayData.email || "",
        password: "temp123456", // Temporary password for backend requirement
        name: displayData.name || "",
        gender: displayData.gender || "",
        bio: displayData.bio || "",
        photoURL: displayData.photoURL || "",
        dateOfBirth: displayData.dateOfBirth ? new Date(displayData.dateOfBirth).toISOString().split('T')[0] : "",
        phoneNumber: displayData.phoneNumber || "",
        alternatePhone: displayData.alternatePhone || "",
        address: displayData.address || "",
        nationality: displayData.nationality || "",
        nidOrPassport: displayData.nidOrPassport || "",
        maritalStatus: displayData.maritalStatus,
        bloodGroup: displayData.bloodGroup || "",
        jobTitle: displayData.jobTitle || "",
        department: displayData.department || "",
        officeLocation: displayData.officeLocation || "",
        hireDate: displayData.hireDate ? new Date(displayData.hireDate).toISOString().split('T')[0] : "",
        probationEndDate: displayData.probationEndDate ? new Date(displayData.probationEndDate).toISOString().split('T')[0] : "",
        employmentType: displayData.employmentType,
        salary: displayData.salary,
        workShift: displayData.workShift || "",
        supervisorId: displayData.supervisorId,
        bankName: displayData.bankName || "",
        bankAccountNumber: displayData.bankAccountNumber || "",
        bankBranch: displayData.bankBranch || "",
        emergencyContactName: displayData.emergencyContactName || "",
        emergencyContactPhone: displayData.emergencyContactPhone || "",
        emergencyRelation: displayData.emergencyRelation || "",
        userRole: displayData.role,
      });
    }
    onCancel?.();
  };

  if (loading) {
    return (
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 border border-red-200 rounded-2xl bg-red-50 dark:border-red-800 lg:p-6">
        <div className="text-center text-red-600 dark:text-red-400">
          <p>Error loading profile information: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="px-2 pr-14 mb-6">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          Edit User Information
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
          Update your complete profile information.
        </p>
      </div>
      
      <form className="flex flex-col">
        <div className="custom-scrollbar h-[600px] overflow-y-auto px-2 pb-3">
          
          {/* Basic Information */}
          <div className="mb-8">
            <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
              Basic Information
            </h5>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div>
                <Label>Name</Label>
                <Input 
                  type="text" 
                  value={formData.name || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label>Email Address</Label>
                <Input 
                  type="email" 
                  value={formData.email || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div>
                <Label>Gender</Label>
                <Input 
                  type="text" 
                  value={formData.gender || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                />
              </div>
              <div>
                <Label>Photo URL</Label>
                <Input 
                  type="url" 
                  value={formData.photoURL || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, photoURL: e.target.value }))}
                />
              </div>
              <div className="col-span-2">
                <Label>Bio</Label>
                <Input 
                  type="text" 
                  value={formData.bio || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="mb-8">
            <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
              Personal Information
            </h5>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div>
                <Label>Date of Birth</Label>
                <Input 
                  type="date" 
                  value={formData.dateOfBirth || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                />
              </div>
              <div>
                <Label>Phone Number</Label>
                <Input 
                  type="tel" 
                  value={formData.phoneNumber || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                />
              </div>
              <div>
                <Label>Alternate Phone</Label>
                <Input 
                  type="tel" 
                  value={formData.alternatePhone || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, alternatePhone: e.target.value }))}
                />
              </div>
              <div>
                <Label>Nationality</Label>
                <Input 
                  type="text" 
                  value={formData.nationality || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, nationality: e.target.value }))}
                />
              </div>
              <div>
                <Label>NID/Passport</Label>
                <Input 
                  type="text" 
                  value={formData.nidOrPassport || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, nidOrPassport: e.target.value }))}
                />
              </div>
              <div>
                <Label>Marital Status</Label>
                <select
                  value={formData.maritalStatus?.toString() || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, maritalStatus: e.target.value ? parseInt(e.target.value) as MaritalStatus : undefined }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select Marital Status</option>
                  <option value={MaritalStatus.Single}>Single</option>
                  <option value={MaritalStatus.Married}>Married</option>
                  <option value={MaritalStatus.Divorced}>Divorced</option>
                  <option value={MaritalStatus.Widowed}>Widowed</option>
                </select>
              </div>
              <div>
                <Label>Blood Group</Label>
                <Input 
                  type="text" 
                  value={formData.bloodGroup || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, bloodGroup: e.target.value }))}
                />
              </div>
              <div className="lg:col-span-2">
                <Label>Address</Label>
                <Input 
                  type="text" 
                  value={formData.address || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Job Information */}
          <div className="mb-8">
            <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
              Job Information
            </h5>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div>
                <Label>Job Title</Label>
                <Input 
                  type="text" 
                  value={formData.jobTitle || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, jobTitle: e.target.value }))}
                />
              </div>
              <div>
                <Label>Department</Label>
                <Input 
                  type="text" 
                  value={formData.department || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                />
              </div>
              <div>
                <Label>Office Location</Label>
                <Input 
                  type="text" 
                  value={formData.officeLocation || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, officeLocation: e.target.value }))}
                />
              </div>
              <div>
                <Label>Employment Type</Label>
                <select
                  value={formData.employmentType?.toString() || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, employmentType: e.target.value ? parseInt(e.target.value) as EmploymentType : undefined }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select Employment Type</option>
                  <option value={EmploymentType.FullTime}>Full Time</option>
                  <option value={EmploymentType.PartTime}>Part Time</option>
                  <option value={EmploymentType.Contract}>Contract</option>
                  <option value={EmploymentType.Intern}>Intern</option>
                </select>
              </div>
              <div>
                <Label>Work Shift</Label>
                <Input 
                  type="text" 
                  value={formData.workShift || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, workShift: e.target.value }))}
                />
              </div>
              <div>
                <Label>Supervisor ID</Label>
                <Input 
                  type="number" 
                  value={formData.supervisorId?.toString() || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, supervisorId: e.target.value ? parseInt(e.target.value) : undefined }))}
                />
              </div>
              <div>
                <Label>Hire Date</Label>
                <Input 
                  type="date" 
                  value={formData.hireDate || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, hireDate: e.target.value }))}
                />
              </div>
              <div>
                <Label>Probation End Date</Label>
                <Input 
                  type="date" 
                  value={formData.probationEndDate || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, probationEndDate: e.target.value }))}
                />
              </div>
              <div>
                <Label>Salary</Label>
                <Input 
                  type="number" 
                  value={formData.salary?.toString() || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, salary: e.target.value ? parseFloat(e.target.value) : undefined }))}
                />
              </div>
            </div>
          </div>

          {/* Banking Information */}
          <div className="mb-8">
            <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
              Banking Information
            </h5>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div>
                <Label>Bank Name</Label>
                <Input 
                  type="text" 
                  value={formData.bankName || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
                />
              </div>
              <div>
                <Label>Bank Account Number</Label>
                <Input 
                  type="text" 
                  value={formData.bankAccountNumber || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, bankAccountNumber: e.target.value }))}
                />
              </div>
              <div className="col-span-2">
                <Label>Bank Branch</Label>
                <Input 
                  type="text" 
                  value={formData.bankBranch || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, bankBranch: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="mb-8">
            <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
              Emergency Contact
            </h5>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div>
                <Label>Contact Name</Label>
                <Input 
                  type="text" 
                  value={formData.emergencyContactName || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                />
              </div>
              <div>
                <Label>Contact Phone</Label>
                <Input 
                  type="tel" 
                  value={formData.emergencyContactPhone || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                />
              </div>
              <div className="col-span-2">
                <Label>Relationship</Label>
                <Input 
                  type="text" 
                  value={formData.emergencyRelation || ""} 
                  onChange={(e) => setFormData(prev => ({ ...prev, emergencyRelation: e.target.value }))}
                />
              </div>
            </div>
          </div>

        </div>
        <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
          <Button size="sm" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UserEditForm;
