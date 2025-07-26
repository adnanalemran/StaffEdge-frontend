/**
 * User Role Constants
 * 
 * This file contains the user role definitions used throughout the application.
 * Centralized role management ensures consistency across components.
 */

// User Role Constants
export const USER_ROLES = {
  ADMIN: 1,
  USER: 2,
  GUEST: 3,
} as const;

// Role Names for Display
export const ROLE_NAMES = {
  [USER_ROLES.ADMIN]: 'Admin',
  [USER_ROLES.USER]: 'User',
  [USER_ROLES.GUEST]: 'Guest',
} as const;

// Role Permissions
export const ROLE_PERMISSIONS = {
  [USER_ROLES.ADMIN]: {
    canManageHolidays: true,
    canManageUsers: true,
    canViewAllTimeSheets: true,
    canEditAllTimeSheets: true,
    canAccessReports: true,
    canManageSystem: true,
  },
  [USER_ROLES.USER]: {
    canManageHolidays: false,
    canManageUsers: false,
    canViewAllTimeSheets: false,
    canEditAllTimeSheets: false,
    canAccessReports: false,
    canManageSystem: false,
    canViewOwnTimeSheet: true,
    canEditOwnTimeSheet: true,
  },
  [USER_ROLES.GUEST]: {
    canManageHolidays: false,
    canManageUsers: false,
    canViewAllTimeSheets: false,
    canEditAllTimeSheets: false,
    canAccessReports: false,
    canManageSystem: false,
    canViewOwnTimeSheet: false,
    canEditOwnTimeSheet: false,
  },
} as const;

// Helper functions
export const getRoleName = (role: number): string => {
  return ROLE_NAMES[role as keyof typeof ROLE_NAMES] || 'Unknown';
};

export const isAdmin = (role?: number): boolean => {
  return role === USER_ROLES.ADMIN;
};

export const isUser = (role?: number): boolean => {
  return role === USER_ROLES.USER;
};

export const isGuest = (role?: number): boolean => {
  return role === USER_ROLES.GUEST;
};

export const hasPermission = (
  userRole: number,
  permission: keyof typeof ROLE_PERMISSIONS[keyof typeof ROLE_PERMISSIONS]
): boolean => {
  const rolePermissions = ROLE_PERMISSIONS[userRole as keyof typeof ROLE_PERMISSIONS];
  return rolePermissions ? rolePermissions[permission] : false;
};

export const canAccessRoute = (userRole: number, requiredRoles?: number[]): boolean => {
  if (!requiredRoles || requiredRoles.length === 0) {
    return true; // No role requirements
  }
  return requiredRoles.includes(userRole);
};

// Type definitions
export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];
export type RoleName = typeof ROLE_NAMES[keyof typeof ROLE_NAMES];
export type RolePermissions = typeof ROLE_PERMISSIONS[keyof typeof ROLE_PERMISSIONS];

export default USER_ROLES;
