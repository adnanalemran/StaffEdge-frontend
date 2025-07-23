import { useAuth } from "../context/AuthContext";
import { getTimeUntilExpiration, isTokenExpiringSoon as checkTokenExpiringSoon, getRoleName, isAdminRole, isManagerRole } from "../utils/auth";

/**
 * Custom hook that provides authentication utilities
 */
export const useAuthUtils = () => {
  const { user, login, logout, isLoading, isAuthenticated } = useAuth();

  /**
   * Get time until current user's token expires
   */
  const getTokenTimeRemaining = (): string => {
    if (!user?.token) return "No token";
    return getTimeUntilExpiration(user.token);
  };

  /**
   * Check if current user's token is expiring soon
   */
  const isTokenExpiringSoon = (minutesThreshold = 5): boolean => {
    if (!user?.token) return false;
    return checkTokenExpiringSoon(user.token, minutesThreshold);
  };

  /**
   * Get user's display name
   */
  const getUserDisplayName = (): string => {
    if (!user) return "";
    return user.name || user.email?.split('@')[0] || "User";
  };

  /**
   * Get user's initials
   */
  const getUserInitials = (): string => {
    if (!user) return "";
    
    if (user.name) {
      const nameParts = user.name.split(' ');
      const firstInitial = nameParts[0]?.[0] || "";
      const lastInitial = nameParts[1]?.[0] || "";
      return `${firstInitial}${lastInitial}`.toUpperCase();
    }
    
    // Fallback to email initials
    const emailPart = user.email?.split('@')[0] || "";
    return emailPart.slice(0, 2).toUpperCase();
  };

  /**
   * Check if user has a specific role (by role number)
   */
  const hasRole = (role: number): boolean => {
    return user?.role === role;
  };

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = (roles: number[]): boolean => {
    return user ? roles.includes(user.role) : false;
  };

  /**
   * Get role name from role number
   */
  const getUserRoleName = (): string => {
    if (!user) return "";
    return getRoleName(user.role);
  };

  /**
   * Check if user has admin privileges
   */
  const isAdmin = (): boolean => {
    return user ? isAdminRole(user.role) : false;
  };

  /**
   * Check if user has manager privileges
   */
  const isManager = (): boolean => {
    return user ? isManagerRole(user.role) : false;
  };

  /**
   * Login with automatic token validation
   */
  const secureLogin = (userData: Parameters<typeof login>[0]) => {
    try {
      login(userData);
      return true;
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    }
  };

  return {
    // Auth state
    user,
    isLoading,
    isAuthenticated,
    
    // Auth actions
    login: secureLogin,
    logout,
    
    // Token utilities
    getTokenTimeRemaining,
    isTokenExpiringSoon,
    
    // User utilities
    getUserDisplayName,
    getUserInitials,
    getUserRoleName,
    hasRole,
    hasAnyRole,
    isAdmin,
    isManager,
  };
};
