// Enums matching the backend models
export enum Role {
  Admin = 0,
  Employee = 1,
  User = 2
}

export enum EmploymentType {
  FullTime = 0,
  PartTime = 1,
  Contract = 2,
  Intern = 3
}

export enum MaritalStatus {
  Single = 0,
  Married = 1,
  Divorced = 2,
  Widowed = 3
}

// Complete User interface matching the backend User model
export interface User {
  id: number;
  
  // Authentication
  email: string;
  password?: string; // Not included in frontend responses for security
  
  // Basic Profile
  name?: string;
  photoURL?: string;
  gender?: string;
  bio?: string;
  role: Role; // Match backend property name
  token?: string; // For login responses
  
  // System Metadata
  isActive: boolean;
  createdDate: string;
  
  // Extended Personal Information
  dateOfBirth?: string;
  phoneNumber?: string;
  alternatePhone?: string;
  address?: string;
  nationality?: string;
  nidOrPassport?: string;
  maritalStatus?: MaritalStatus;
  bloodGroup?: string;
  
  // Job/Work Details
  jobTitle?: string;
  department?: string;
  officeLocation?: string;
  hireDate?: string;
  probationEndDate?: string;
  employmentType?: EmploymentType;
  salary?: number;
  workShift?: string;
  supervisorId?: number;
  
  // Bank Information
  bankName?: string;
  bankAccountNumber?: string;
  bankBranch?: string;
  
  // Emergency Contact
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyRelation?: string;
  
  // System Metadata (additional)
  lastLogin?: string;
}

// For API responses
export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export type UserResponse = ApiResponse<User>;
export type UsersResponse = ApiResponse<User[]>;
