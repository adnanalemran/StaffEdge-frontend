import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import useAuth from "../../hooks/useAuth";
import { useUserProfile } from "../../hooks/useUserProfile";
import { Role, EmploymentType, MaritalStatus } from "../../types/user";
import { userProfileService, UserUpdateRequest } from "../../services/userProfileService";
import { useState } from "react";

export default function UserInfoCard() {
  const { isOpen, openModal, closeModal } = useModal();
  const { user, storeUser } = useAuth() || {};
  const { profileData, loading, error } = useUserProfile();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<UserUpdateRequest>({
    email: "",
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
  });

  const handleSave = async () => {
    if (!displayData?.id) return;
    
    setSaving(true);
    try {
      const response = await userProfileService.updateUserProfile(displayData.id, formData);
      if (response.statusCode === 200) {
        // Update the stored user data
        if (storeUser) {
          storeUser(response.data);
        }
        closeModal();
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      // Handle error (show toast, etc.)
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = () => {
    // Initialize form data with current user data
    if (displayData) {
      setFormData({
        email: displayData.email || "",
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
      });
    }
    openModal();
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

  const displayData = profileData || user;

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (!amount) return "Not set";
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const getRoleText = (role: number | undefined) => {
    switch (role) {
      case Role.Admin: return "Admin";
      case Role.Employee: return "Employee";  
      case Role.User: return "User";
      default: return "Not set";
    }
  };

  const getEmploymentTypeText = (type: number | undefined) => {
    switch (type) {
      case EmploymentType.FullTime: return "Full Time";
      case EmploymentType.PartTime: return "Part Time";
      case EmploymentType.Contract: return "Contract";
      case EmploymentType.Intern: return "Intern";
      default: return "Not set";
    }
  };

  const getMaritalStatusText = (status: number | undefined) => {
    switch (status) {
      case MaritalStatus.Single: return "Single";
      case MaritalStatus.Married: return "Married";
      case MaritalStatus.Divorced: return "Divorced";
      case MaritalStatus.Widowed: return "Widowed";
      default: return "Not set";
    }
  };

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6">
        
        {/* Basic Information */}
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
            Basic Information
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">User ID</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">#{displayData?.id || "N/A"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Name</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.name || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Email Address</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.email || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Gender</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.gender || "Not specified"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Role</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{getRoleText(displayData?.role)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Status</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                <span className={`px-2 py-1 rounded-full text-xs ${displayData?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {displayData?.isActive ? 'Active' : 'Inactive'}
                </span>
              </p>
            </div>
            <div className="lg:col-span-3">
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Bio</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.bio || "No bio available"}</p>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
            Personal Information
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Date of Birth</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(displayData?.dateOfBirth)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Phone Number</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.phoneNumber || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Alternate Phone</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.alternatePhone || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Nationality</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.nationality || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">NID/Passport</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.nidOrPassport || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Marital Status</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{getMaritalStatusText(displayData?.maritalStatus)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Blood Group</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.bloodGroup || "Not set"}</p>
            </div>
            <div className="lg:col-span-2">
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Address</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.address || "Not set"}</p>
            </div>
          </div>
        </div>

        {/* Job Information */}
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
            Job Information
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Job Title</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.jobTitle || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Department</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.department || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Office Location</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.officeLocation || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Employment Type</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{getEmploymentTypeText(displayData?.employmentType)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Work Shift</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.workShift || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Supervisor ID</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.supervisorId ? `#${displayData.supervisorId}` : "Not assigned"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Hire Date</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(displayData?.hireDate)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Probation End Date</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(displayData?.probationEndDate)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Salary</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{formatCurrency(displayData?.salary)}</p>
            </div>
          </div>
        </div>

        {/* Banking Information */}
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
            Banking Information
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Bank Name</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.bankName || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Account Number</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.bankAccountNumber || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Bank Branch</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.bankBranch || "Not set"}</p>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
            Emergency Contact
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Contact Name</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.emergencyContactName || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Contact Phone</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.emergencyContactPhone || "Not set"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Relationship</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{displayData?.emergencyRelation || "Not set"}</p>
            </div>
          </div>
        </div>

        {/* System Information */}
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
            System Information
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Created Date</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(displayData?.createdDate)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Last Login</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(displayData?.lastLogin)}</p>
            </div>
          </div>
        </div>

        {/* Edit Button */}
        <div className="flex justify-end mt-4">
          <button
            onClick={openEditModal}
            className="flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            <svg
              className="fill-current"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                fill=""
              />
            </svg>
            Edit
          </button>
        </div>
      </div>

      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[900px] m-4">
        <div className="no-scrollbar relative w-full max-w-[900px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
          <div className="px-2 pr-14">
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
                    <Label>Blood Group</Label>
                    <Input 
                      type="text" 
                      value={formData.bloodGroup || ""} 
                      onChange={(e) => setFormData(prev => ({ ...prev, bloodGroup: e.target.value }))}
                    />
                  </div>
                  <div className="col-span-2">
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
                    <Label>Work Shift</Label>
                    <Input 
                      type="text" 
                      value={formData.workShift || ""} 
                      onChange={(e) => setFormData(prev => ({ ...prev, workShift: e.target.value }))}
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
                  <div>
                    <Label>Supervisor ID</Label>
                    <Input 
                      type="number" 
                      value={formData.supervisorId?.toString() || ""} 
                      onChange={(e) => setFormData(prev => ({ ...prev, supervisorId: e.target.value ? parseInt(e.target.value) : undefined }))}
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
              <Button size="sm" variant="outline" onClick={closeModal}>
                Close
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
