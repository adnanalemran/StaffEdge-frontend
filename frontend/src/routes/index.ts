/**
 * Routes Module - Main Export
 * 
 * This file serves as the main entry point for the routes module,
 * providing easy access to all route-related functionality.
 */

// Export route constants
export { ROUTES, PUBLIC_ROUTES, PROTECTED_ROUTES, ROUTE_GROUPS, ROUTE_METADATA } from './routes';

// Export type definitions
export type {
  RouteKeys,
  RoutePaths,
  PublicRoutes,
  ProtectedRoutes,
  RouteMetadata,
  NavItem,
  RouteConfig,
  BreadcrumbItem,
  RouteGuardResult,
  RouteMetadataLookup,
  RouteParams,
  NavigationGroup,
} from './types';

// Export utility functions
export {
  generateBreadcrumbs,
  checkRouteAccess,
  checkRouteAccessWithAutoLogout,
  useRouteGuard,
  getPageTitle,
  getRouteIcon,
  requiresAuthentication,
  getAccessibleRoutes,
  buildUrl,
  parseQueryParams,
  matchesRoute,
  getDefaultRedirectPath,
  isValidRoute,
  getFilteredNavItems,
  isProtectedRoute,
  isPublicRoute,
} from './utils';

// Re-export routes as default
export { default } from './routes';
