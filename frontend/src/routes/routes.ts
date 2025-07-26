/**
 * Application Routes Configuration
 * 
 * This file contains all the route paths used throughout the application.
 * Centralized route management helps maintain consistency and makes
 * route changes easier to manage.
 */

import { USER_ROLES } from '../constants/roles';

// Public Routes (No authentication required)
export const PUBLIC_ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  NOT_FOUND: '*',
} as const;

// Protected Routes (Authentication required)
export const PROTECTED_ROUTES = {
  // Dashboard
  HOME: '/',
  DASHBOARD: '/',

  // Time Management
  TIME_SHEET: '/time-sheet',
  HOLIDAY_MANAGEMENT: '/holiday-management',

  // Calendar & Events
  CALENDAR: '/calendar',

  // User Management
  PROFILE: '/profile',
  USER_PROFILES: '/profile',

  // Forms
  FORM_ELEMENTS: '/form-elements',

  // Tables
  BASIC_TABLES: '/basic-tables',

  // UI Elements
  ALERTS: '/alerts',
  AVATARS: '/avatars',
  BADGES: '/badge',
  BUTTONS: '/buttons',
  IMAGES: '/images',
  VIDEOS: '/videos',

  // Charts
  LINE_CHART: '/line-chart',
  BAR_CHART: '/bar-chart',

  // Other Pages
  BLANK: '/blank',
  ICONS: '/icons',
  ERROR_404: '/error-404',
} as const;

// All Routes Combined
export const ROUTES = {
  ...PUBLIC_ROUTES,
  ...PROTECTED_ROUTES,
} as const;

// Route Groups for easier management
export const ROUTE_GROUPS = {
  AUTH: [
    ROUTES.LOGIN,
    ROUTES.SIGNUP,
  ],
  DASHBOARD: [
    ROUTES.HOME,
    ROUTES.DASHBOARD,
  ],
  TIME_MANAGEMENT: [
    ROUTES.TIME_SHEET,
    ROUTES.HOLIDAY_MANAGEMENT,
  ],
  USER_MANAGEMENT: [
    ROUTES.PROFILE,
    ROUTES.USER_PROFILES,
  ],
  FORMS: [
    ROUTES.FORM_ELEMENTS,
  ],
  TABLES: [
    ROUTES.BASIC_TABLES,
  ],
  UI_ELEMENTS: [
    ROUTES.ALERTS,
    ROUTES.AVATARS,
    ROUTES.BADGES,
    ROUTES.BUTTONS,
    ROUTES.IMAGES,
    ROUTES.VIDEOS,
  ],
  CHARTS: [
    ROUTES.LINE_CHART,
    ROUTES.BAR_CHART,
  ],
  UTILITIES: [
    ROUTES.CALENDAR,
    ROUTES.BLANK,
    ROUTES.ICONS,
  ],
} as const;

// Route Metadata for navigation and breadcrumbs
export const ROUTE_METADATA = {
  [ROUTES.HOME]: {
    title: 'Dashboard',
    breadcrumb: 'Dashboard',
    icon: 'GridIcon',
    requiresAuth: true,
  },
  [ROUTES.TIME_SHEET]: {
    title: 'Time Sheet',
    breadcrumb: 'Time Sheet',
    icon: 'TableIcon',
    requiresAuth: true,
  },
  [ROUTES.HOLIDAY_MANAGEMENT]: {
    title: 'Holiday Management',
    breadcrumb: 'Holiday Management',
    icon: 'CalenderIcon',
    requiresAuth: true,
    requiredRoles: [USER_ROLES.ADMIN, USER_ROLES.USER], // Admin and User roles (not Guest)
  },
  [ROUTES.CALENDAR]: {
    title: 'Calendar',
    breadcrumb: 'Calendar',
    icon: 'CalenderIcon',
    requiresAuth: true,
  },
  [ROUTES.PROFILE]: {
    title: 'User Profile',
    breadcrumb: 'Profile',
    icon: 'UserCircleIcon',
    requiresAuth: true,
  },
  [ROUTES.FORM_ELEMENTS]: {
    title: 'Form Elements',
    breadcrumb: 'Forms / Form Elements',
    icon: 'ListIcon',
    requiresAuth: true,
  },
  [ROUTES.BASIC_TABLES]: {
    title: 'Basic Tables',
    breadcrumb: 'Tables / Basic Tables',
    icon: 'TableIcon',
    requiresAuth: true,
  },
  [ROUTES.ALERTS]: {
    title: 'Alerts',
    breadcrumb: 'UI Elements / Alerts',
    icon: 'BoxCubeIcon',
    requiresAuth: true,
  },
  [ROUTES.AVATARS]: {
    title: 'Avatars',
    breadcrumb: 'UI Elements / Avatars',
    icon: 'BoxCubeIcon',
    requiresAuth: true,
  },
  [ROUTES.BADGES]: {
    title: 'Badges',
    breadcrumb: 'UI Elements / Badges',
    icon: 'BoxCubeIcon',
    requiresAuth: true,
  },
  [ROUTES.BUTTONS]: {
    title: 'Buttons',
    breadcrumb: 'UI Elements / Buttons',
    icon: 'BoxCubeIcon',
    requiresAuth: true,
  },
  [ROUTES.IMAGES]: {
    title: 'Images',
    breadcrumb: 'UI Elements / Images',
    icon: 'BoxCubeIcon',
    requiresAuth: true,
  },
  [ROUTES.VIDEOS]: {
    title: 'Videos',
    breadcrumb: 'UI Elements / Videos',
    icon: 'BoxCubeIcon',
    requiresAuth: true,
  },
  [ROUTES.LINE_CHART]: {
    title: 'Line Chart',
    breadcrumb: 'Charts / Line Chart',
    icon: 'PieChartIcon',
    requiresAuth: true,
  },
  [ROUTES.BAR_CHART]: {
    title: 'Bar Chart',
    breadcrumb: 'Charts / Bar Chart',
    icon: 'PieChartIcon',
    requiresAuth: true,
  },
  [ROUTES.BLANK]: {
    title: 'Blank Page',
    breadcrumb: 'Pages / Blank Page',
    icon: 'PageIcon',
    requiresAuth: true,
  },
  [ROUTES.ICONS]: {
    title: 'Icons',
    breadcrumb: 'Icons',
    icon: 'BoxCubeIcon',
    requiresAuth: true,
  },
  [ROUTES.LOGIN]: {
    title: 'Sign In',
    breadcrumb: 'Sign In',
    requiresAuth: false,
  },
  [ROUTES.SIGNUP]: {
    title: 'Sign Up',
    breadcrumb: 'Sign Up',
    requiresAuth: false,
  },
} as const;

// Utility functions for route management
export const getRouteMetadata = (path: string) => {
  return ROUTE_METADATA[path as keyof typeof ROUTE_METADATA];
};

export const isProtectedRoute = (path: string): boolean => {
  return Object.values(PROTECTED_ROUTES).includes(path as (typeof PROTECTED_ROUTES)[keyof typeof PROTECTED_ROUTES]);
};

export const isPublicRoute = (path: string): boolean => {
  return Object.values(PUBLIC_ROUTES).includes(path as (typeof PUBLIC_ROUTES)[keyof typeof PUBLIC_ROUTES]);
};

export const getRoutesInGroup = (group: keyof typeof ROUTE_GROUPS) => {
  return ROUTE_GROUPS[group];
};

export default ROUTES;
