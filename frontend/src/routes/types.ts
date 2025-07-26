/**
 * Route Type Definitions
 * 
 * This file contains TypeScript type definitions for the route system.
 */

import { ROUTES, PUBLIC_ROUTES, PROTECTED_ROUTES, ROUTE_METADATA } from './routes';

// Extract route string literal types
export type RouteKeys = keyof typeof ROUTES;
export type RoutePaths = typeof ROUTES[RouteKeys];
export type PublicRoutes = typeof PUBLIC_ROUTES[keyof typeof PUBLIC_ROUTES];
export type ProtectedRoutes = typeof PROTECTED_ROUTES[keyof typeof PROTECTED_ROUTES];

// Route metadata type
export type RouteMetadata = {
  title: string;
  breadcrumb: string;
  icon?: string;
  requiresAuth: boolean;
  requiredRoles?: (1 | 2 | 3)[]; // Admin = 1, User = 2, Guest = 3
};

// Navigation item type for sidebar
export type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: RoutePaths;
  subItems?: Array<{
    name: string;
    path: RoutePaths;
  }>;
};

// Route configuration type
export type RouteConfig = {
  path: RoutePaths;
  component: React.ComponentType;
  requiresAuth: boolean;
  requiredRoles?: (1 | 2 | 3)[]; // Admin = 1, User = 2, Guest = 3
  layout?: 'auth' | 'dashboard' | 'none';
};

// Breadcrumb item type
export type BreadcrumbItem = {
  label: string;
  path?: RoutePaths;
  isActive?: boolean;
};

// Route guard result type
export type RouteGuardResult = {
  canAccess: boolean;
  redirectTo?: RoutePaths;
  reason?: 'not_authenticated' | 'insufficient_permissions' | 'unknown';
};

// Route metadata lookup type
export type RouteMetadataLookup = typeof ROUTE_METADATA;

// Utility type for route parameters
export type RouteParams<T extends string> = {
  [K in T]: string;
};

// Navigation group type
export type NavigationGroup = {
  title: string;
  items: NavItem[];
  requiredRole?: 1 | 2 | 3; // Admin = 1, User = 2, Guest = 3
  isCollapsible?: boolean;
};

export default RoutePaths;
