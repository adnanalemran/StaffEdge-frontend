/**
 * Route Guard Hook
 * 
 * This hook provides automatic route protection with role-based access control
 * and automatic logout for unauthorized access attempts.
 */

import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkRouteAccess, type RoutePaths } from '../router';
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
const useRouteProtection = (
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
    
    const accessResult = checkRouteAccess(
      currentPath,
      isAuthenticated
    );

    // Handle logout if autoLogout is enabled and access is denied
    if (!accessResult.canAccess && autoLogout && accessResult.reason === 'not_authenticated') {
      logout();
    }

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
    isAuthorized: isAuthenticated && checkRouteAccess(currentPath, isAuthenticated).canAccess,
    user,
    isAuthenticated,
  };
};

/**
 * HOC for protecting components with automatic logout
 */
export const withRouteProtection = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  requiredRoles?: number[]
): React.FC<P> => {
  const ProtectedComponent: React.FC<P> = (props) => {
    const location = useLocation();
    const { isAuthenticated } = useAuth();
    
    const accessResult = checkRouteAccess(
      location.pathname, 
      isAuthenticated
    );

    if (!accessResult.canAccess) {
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
  const { isAuthenticated } = useAuth();
  
  const accessResult = checkRouteAccess(
    path,
    isAuthenticated
  );

  return {
    canAccess: accessResult.canAccess,
    reason: accessResult.reason,
    redirectTo: accessResult.redirectTo,
  };
};

export default useRouteProtection;
