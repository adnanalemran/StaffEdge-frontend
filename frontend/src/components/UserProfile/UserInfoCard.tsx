import useAuth from "../../hooks/useAuth";
import { useUserProfile } from "../../hooks/useUserProfile";
import { Role, EmploymentType, MaritalStatus } from "../../types/user";

export default function UserInfoCard() {
  const { user } = useAuth() || {};
  const { profileData, loading, error } = useUserProfile();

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
      </div>
    </div>
  );
}
