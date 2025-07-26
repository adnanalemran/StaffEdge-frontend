/**
 * Route Guard Hook
 * 
 * This hook provides automatic route protection with role-based access control
 * and automatic logout for unauthorized access attempts.
 */

import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkRouteAccess, type RoutePaths } from '../routes';
import { toast } from 'react-toastify';

interface UseRouteProtectionOptions {
  requiredRoles?: number[];
  redirectTo?: RoutePaths;
  showToast?: boolean;
  autoLogout?: boolean;
}

/**
 * Hook for protecting routes with automatic logout on unauthorized access
 */
export const useRouteProtection = (
  currentPath: RoutePaths,
  options: UseRouteProtectionOptions = {}
) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const {
    autoLogout = true,
    showToast = true,
    redirectTo
  } = options;

  useEffect(() => {
    // Skip check for public routes
    if (!currentPath || currentPath === '/login' || currentPath === '/signup') {
      return;
    }

    const logoutFunction = autoLogout ? logout : undefined;
    
    const accessResult = checkRouteAccess(
      currentPath,
      isAuthenticated,
      user?.role,
      logoutFunction
    );

    if (!accessResult.canAccess) {
      // Show toast notification for unauthorized access
      if (showToast) {
        const messages = {
          'not_authenticated': 'Please log in to access this page.',
          'insufficient_permissions': 'You do not have permission to access this page. You have been logged out.',
          'unknown': 'This page was not found.',
        };
        
        const message = messages[accessResult.reason || 'unknown'];
        toast.error(message);
      }

      // Redirect to appropriate page
      const targetPath = redirectTo || accessResult.redirectTo || '/login';
      
      if (targetPath !== location.pathname) {
        navigate(targetPath, { 
          replace: true,
          state: { from: location } 
        });
      }
    }
  }, [currentPath, isAuthenticated, user?.role, navigate, location, logout, autoLogout, showToast, redirectTo]);

  return {
    isAuthorized: isAuthenticated && checkRouteAccess(currentPath, isAuthenticated, user?.role).canAccess,
    user,
    isAuthenticated,
  };
};

/**
 * HOC for protecting components with automatic logout
 */
export const withRouteProtection = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  requiredRoles?: number[],
  options: UseRouteProtectionOptions = {}
): React.FC<P> => {
  const ProtectedComponent: React.FC<P> = (props) => {
    const location = useLocation();
    const { isAuthorized } = useRouteProtection(
      location.pathname as RoutePaths, 
      { ...options, requiredRoles }
    );

    if (!isAuthorized) {
      return null; // Component will be unmounted during redirect
    }

    return React.createElement(WrappedComponent, props);
  };

  ProtectedComponent.displayName = `withRouteProtection(${WrappedComponent.displayName || WrappedComponent.name})`;
  
  return ProtectedComponent;
};

/**
 * Hook for checking if user can access a specific route
 */
export const useCanAccessRoute = (path: RoutePaths) => {
  const { user, isAuthenticated } = useAuth();
  
  const accessResult = checkRouteAccess(
    path,
    isAuthenticated,
    user?.role
  );

  return {
    canAccess: accessResult.canAccess,
    reason: accessResult.reason,
    redirectTo: accessResult.redirectTo,
  };
};

export default useRouteProtection;
