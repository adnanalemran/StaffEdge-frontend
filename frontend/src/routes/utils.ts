/**
 * Route Utilities
 * 
 * This file contains utility functions for route management,
 * navigation, and route-based operations.
 */

import { ROUTES, ROUTE_METADATA, isProtectedRoute, isPublicRoute } from './routes';
import { USER_ROLES } from '../constants/roles';
import type { RoutePaths, RouteGuardResult, BreadcrumbItem } from './types';

// Type for logout function
type LogoutFunction = () => void;

/**
 * Generate breadcrumb items for a given route path
 */
export const generateBreadcrumbs = (path: RoutePaths): BreadcrumbItem[] => {
  const metadata = ROUTE_METADATA[path as keyof typeof ROUTE_METADATA];
  if (!metadata) {
    return [{ label: 'Unknown', isActive: true }];
  }

  const breadcrumbParts = metadata.breadcrumb.split(' / ');
  const breadcrumbs: BreadcrumbItem[] = [];

  // Add Home as first item if not already home
  if (path !== ROUTES.HOME) {
    breadcrumbs.push({
      label: 'Dashboard',
      path: ROUTES.HOME,
      isActive: false,
    });
  }

  // Add intermediate breadcrumb items
  breadcrumbParts.forEach((part: string, index: number) => {
    const isLast = index === breadcrumbParts.length - 1;
    breadcrumbs.push({
      label: part,
      path: isLast ? path : undefined,
      isActive: isLast,
    });
  });

  return breadcrumbs;
};

/**
 * Check if a user can access a route based on authentication and roles
 * Automatically logs out user if access is denied due to insufficient permissions
 */
export const checkRouteAccess = (
  path: RoutePaths,
  isAuthenticated: boolean,
  userRole?: number,
  logoutFunction?: LogoutFunction
): RouteGuardResult => {
  const metadata = ROUTE_METADATA[path as keyof typeof ROUTE_METADATA];
  
  // If route doesn't exist in metadata, deny access
  if (!metadata) {
    return {
      canAccess: false,
      redirectTo: ROUTES.NOT_FOUND,
      reason: 'unknown',
    };
  }

  // Public routes are always accessible
  if (!metadata.requiresAuth) {
    return { canAccess: true };
  }

  // Check authentication for protected routes
  if (!isAuthenticated) {
    return {
      canAccess: false,
      redirectTo: ROUTES.LOGIN,
      reason: 'not_authenticated',
    };
  }

  // Check role-based permissions
  if ('requiredRoles' in metadata && metadata.requiredRoles && userRole !== undefined) {
    const validRoles = [...metadata.requiredRoles] as number[];
    if (!validRoles.includes(userRole)) {
      // Auto logout if user doesn't have sufficient permissions
      if (logoutFunction) {
        console.warn(`Access denied to ${path}. User role ${userRole} not in required roles: [${validRoles.join(', ')}]. Logging out user.`);
        logoutFunction();
      }
      
      return {
        canAccess: false,
        redirectTo: ROUTES.LOGIN,
        reason: 'insufficient_permissions',
      };
    }
  }

  return { canAccess: true };
};

/**
 * Enhanced route guard with automatic logout for unauthorized access
 * This should be used in route components that need strict access control
 */
export const checkRouteAccessWithAutoLogout = (
  path: RoutePaths,
  isAuthenticated: boolean,
  userRole?: number,
  logoutFunction?: LogoutFunction
): RouteGuardResult => {
  return checkRouteAccess(path, isAuthenticated, userRole, logoutFunction);
};

/**
 * Route guard hook for React components
 * Automatically handles unauthorized access with logout
 */
export const useRouteGuard = (
  path: RoutePaths,
  isAuthenticated: boolean,
  userRole?: number,
  logoutFunction?: LogoutFunction
): { canAccess: boolean; shouldRedirect: boolean; redirectTo?: RoutePaths } => {
  const result = checkRouteAccess(path, isAuthenticated, userRole, logoutFunction);
  
  return {
    canAccess: result.canAccess,
    shouldRedirect: !result.canAccess,
    redirectTo: result.redirectTo,
  };
};

/**
 * Get the page title for a given route
 */
export const getPageTitle = (path: RoutePaths, appName = 'Timesheet'): string => {
  const metadata = ROUTE_METADATA[path as keyof typeof ROUTE_METADATA];
  if (!metadata) {
    return appName;
  }
  return `${metadata.title} | ${appName}`;
};

/**
 * Get the icon name for a route
 */
export const getRouteIcon = (path: RoutePaths): string | undefined => {
  const metadata = ROUTE_METADATA[path as keyof typeof ROUTE_METADATA];
  return 'icon' in metadata ? metadata.icon : undefined;
};

/**
 * Check if a route requires authentication
 */
export const requiresAuthentication = (path: RoutePaths): boolean => {
  const metadata = ROUTE_METADATA[path as keyof typeof ROUTE_METADATA];
  return metadata?.requiresAuth ?? false;
};

/**
 * Get routes that a user can access based on their role
 */
export const getAccessibleRoutes = (
  isAuthenticated: boolean,
  userRole?: number
): RoutePaths[] => {
  return Object.keys(ROUTE_METADATA).filter((path) => {
    const result = checkRouteAccess(path as RoutePaths, isAuthenticated, userRole);
    return result.canAccess;
  }) as RoutePaths[];
};

/**
 * Build a URL with query parameters
 */
export const buildUrl = (
  path: RoutePaths,
  params?: Record<string, string | number>,
  hash?: string
): string => {
  let url = path;
  
  // Add query parameters
  if (params && Object.keys(params).length > 0) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      searchParams.append(key, String(value));
    });
    url += `?${searchParams.toString()}`;
  }
  
  // Add hash
  if (hash) {
    url += `#${hash}`;
  }
  
  return url;
};

/**
 * Parse query parameters from current URL
 */
export const parseQueryParams = (search: string): Record<string, string> => {
  const params = new URLSearchParams(search);
  const result: Record<string, string> = {};
  
  params.forEach((value, key) => {
    result[key] = value;
  });
  
  return result;
};

/**
 * Check if current path matches a route pattern
 */
export const matchesRoute = (currentPath: string, routePath: RoutePaths): boolean => {
  // Exact match
  if (currentPath === routePath) {
    return true;
  }
  
  // Check if it's a sub-route (for highlighting parent menu items)
  if (currentPath.startsWith(routePath) && routePath !== ROUTES.HOME) {
    return true;
  }
  
  return false;
};

/**
 * Get the default redirect path after login based on user role
 */
export const getDefaultRedirectPath = (userRole?: number): RoutePaths => {
  // Customize based on user role
  switch (userRole) {
    case USER_ROLES.ADMIN: // Admin
      return ROUTES.HOME;
    case USER_ROLES.USER: // User
      return ROUTES.TIME_SHEET;
    case USER_ROLES.GUEST: // Guest
    default:
      return ROUTES.HOME;
  }
};

/**
 * Validate route path
 */
export const isValidRoute = (path: string): path is RoutePaths => {
  return Object.values(ROUTES).includes(path as RoutePaths);
};

/**
 * Get navigation items filtered by user permissions
 */
export const getFilteredNavItems = (
  navItems: Array<{ path?: RoutePaths; subItems?: Array<{ path: RoutePaths }> }>,
  isAuthenticated: boolean,
  userRole?: number
) => {
  return navItems.filter((item) => {
    // Check main item
    if (item.path) {
      const result = checkRouteAccess(item.path, isAuthenticated, userRole);
      if (!result.canAccess) return false;
    }
    
    // Check sub-items
    if (item.subItems) {
      const accessibleSubItems = item.subItems.filter((subItem) => {
        const result = checkRouteAccess(subItem.path, isAuthenticated, userRole);
        return result.canAccess;
      });
      
      // If no sub-items are accessible, hide the parent
      if (accessibleSubItems.length === 0) return false;
    }
    
    return true;
  });
};

export {
  isProtectedRoute,
  isPublicRoute,
  ROUTES,
  ROUTE_METADATA,
};
