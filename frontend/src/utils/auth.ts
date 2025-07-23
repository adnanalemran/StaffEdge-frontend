// Utility functions for authentication and token management

export interface TokenPayload {
  nameid: string;
  email: string;
  role: string;
  name: string;
  nbf: number;
  exp: number;
  iat: number;
  iss: string;
  aud: string;
}

/**
 * Decode JWT token payload
 */
export const decodeToken = (token: string): TokenPayload | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  const payload = decodeToken(token);
  if (!payload) return true;
  
  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp < currentTime;
};

/**
 * Check if token will expire soon (within 5 minutes)
 */
export const isTokenExpiringSoon = (token: string, minutesThreshold = 5): boolean => {
  const payload = decodeToken(token);
  if (!payload) return true;
  
  const currentTime = Math.floor(Date.now() / 1000);
  const thresholdTime = currentTime + (minutesThreshold * 60);
  return payload.exp < thresholdTime;
};

/**
 * Get token expiration time as Date
 */
export const getTokenExpirationDate = (token: string): Date | null => {
  const payload = decodeToken(token);
  if (!payload) return null;
  
  return new Date(payload.exp * 1000);
};

/**
 * Format time remaining until token expires
 */
export const getTimeUntilExpiration = (token: string): string => {
  const expirationDate = getTokenExpirationDate(token);
  if (!expirationDate) return 'Invalid token';
  
  const now = new Date();
  const timeLeft = expirationDate.getTime() - now.getTime();
  
  if (timeLeft <= 0) return 'Expired';
  
  const minutes = Math.floor(timeLeft / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''}`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
  return `${minutes} minute${minutes > 1 ? 's' : ''}`;
};

/**
 * Role mapping utilities
 */
export const ROLE_MAP: { [key: number]: string } = {
  0: "User",
  1: "Admin", 
  2: "Manager",
  3: "Super Admin"
};

/**
 * Get role name from role number
 */
export const getRoleName = (roleNumber: number): string => {
  return ROLE_MAP[roleNumber] || "Unknown";
};

/**
 * Check if role has admin privileges
 */
export const isAdminRole = (roleNumber: number): boolean => {
  return roleNumber >= 1; // Admin, Manager, Super Admin
};

/**
 * Check if role has manager privileges  
 */
export const isManagerRole = (roleNumber: number): boolean => {
  return roleNumber >= 2; // Manager, Super Admin
};
