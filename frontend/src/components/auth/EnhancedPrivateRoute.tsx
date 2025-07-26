/**
 * Enhanced Private Route Component with Auto-Logout
 * 
 * This component provides route protection with automatic logout
 * when users don't have sufficient permissions.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { checkRouteAccess, ROUTES, type RoutePaths } from '../../router';
import Loading from '../ui/Loading';
import { toast } from 'react-toastify';

interface EnhancedPrivateRouteProps {
  children: React.ReactNode;
  requiredRoles?: number[];
  fallbackPath?: RoutePaths;
  showUnauthorizedToast?: boolean;
  autoLogout?: boolean;
}

const EnhancedPrivateRoute: React.FC<EnhancedPrivateRouteProps> = ({
  children,
  requiredRoles,
  fallbackPath = ROUTES.LOGIN,
  showUnauthorizedToast = true,
  autoLogout = true,
}) => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const location = useLocation();

  // Show loading while authentication is being checked
  if (isLoading) {
    return <Loading message="Checking permissions..." />;
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  // Check route access with current user role
  const currentPath = location.pathname as RoutePaths;
  const accessResult = checkRouteAccess(
    currentPath,
    isAuthenticated
  );

  // Handle logout if autoLogout is enabled and access is denied
  if (!accessResult.canAccess && autoLogout && accessResult.reason === 'not_authenticated') {
    logout();
  }

  // If access is denied
  if (!accessResult.canAccess) {
    // Show toast notification if enabled
    if (showUnauthorizedToast) {
      const messages: { [key: string]: string } = {
        'insufficient_permissions': 'Access denied. You have been logged out due to insufficient permissions.',
        'not_authenticated': 'Authentication required.',
        'unknown': 'Page not found.',
      };
      
      const reason = accessResult.reason || 'unknown';
      const message = messages[reason] || messages['unknown'];
      toast.error(message);
    }

    // Additional role-based check if requiredRoles is specified
    if (requiredRoles && user?.role && !requiredRoles.includes(user.role)) {
      if (autoLogout) {
        console.warn(`User role ${user.role} not in required roles: [${requiredRoles.join(', ')}]. Auto-logout triggered.`);
        logout();
      }
    }

    // Redirect to fallback path or determined redirect path
    const redirectPath = accessResult.redirectTo || fallbackPath;
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  // Render protected content
  return <>{children}</>;
};

export default EnhancedPrivateRoute;
