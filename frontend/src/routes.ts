/**
 * Application Routes Configuration
 * 
 * This file contains all the route paths used throughout the application.
 * Centralized route management helps maintain consistency and makes
 * route changes easier to manage.
 */

// Route Constants
export const ROUTES = {
  // Auth Routes
  LOGIN: '/login',
  SIGNUP: '/signup',
  
  // Main Routes
  HOME: '/',
  TIME_SHEET: '/time-sheet',
  HOLIDAY_MANAGEMENT: '/holiday-management',
  PROFILE: '/profile',
  CALENDAR: '/calendar',
  BLANK: '/blank',
  ICONS: '/icons',
  FORM_ELEMENTS: '/form-elements',
  BASIC_TABLES: '/basic-tables',
  ALERTS: '/alerts',
  AVATARS: '/avatars',
  BADGES: '/badges',
  BUTTONS: '/buttons',
  IMAGES: '/images',
  VIDEOS: '/videos',
  LINE_CHART: '/line-chart',
  BAR_CHART: '/bar-chart',
  
  // Error Routes
  NOT_FOUND: '*',
} as const

// Route Groups
export const PUBLIC_ROUTES = {
  LOGIN: ROUTES.LOGIN,
  SIGNUP: ROUTES.SIGNUP,
  NOT_FOUND: ROUTES.NOT_FOUND,
} as const

export const PROTECTED_ROUTES = {
  HOME: ROUTES.HOME,
  TIME_SHEET: ROUTES.TIME_SHEET,
  HOLIDAY_MANAGEMENT: ROUTES.HOLIDAY_MANAGEMENT,
  PROFILE: ROUTES.PROFILE,
  CALENDAR: ROUTES.CALENDAR,
  BLANK: ROUTES.BLANK,
  ICONS: ROUTES.ICONS,
  FORM_ELEMENTS: ROUTES.FORM_ELEMENTS,
  BASIC_TABLES: ROUTES.BASIC_TABLES,
  ALERTS: ROUTES.ALERTS,
  AVATARS: ROUTES.AVATARS,
  BADGES: ROUTES.BADGES,
  BUTTONS: ROUTES.BUTTONS,
  IMAGES: ROUTES.IMAGES,
  VIDEOS: ROUTES.VIDEOS,
  LINE_CHART: ROUTES.LINE_CHART,
  BAR_CHART: ROUTES.BAR_CHART,
} as const

// Route Groups for easier management
export const ROUTE_GROUPS = {
  AUTH: [
    ROUTES.LOGIN,
    ROUTES.SIGNUP,
  ],
  DASHBOARD: [
    ROUTES.HOME,
  ],
  TIME_MANAGEMENT: [
    ROUTES.TIME_SHEET,
    ROUTES.HOLIDAY_MANAGEMENT,
  ],
  USER_MANAGEMENT: [
    ROUTES.PROFILE,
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
} as const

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
} as const

// Type definitions
export type RoutePaths = typeof ROUTES[keyof typeof ROUTES]
export type PublicRoutePaths = typeof PUBLIC_ROUTES[keyof typeof PUBLIC_ROUTES]
export type ProtectedRoutePaths = typeof PROTECTED_ROUTES[keyof typeof PROTECTED_ROUTES]

export interface NavItem {
  key: string
  label: string
  icon: string
  path: string
  submenu?: NavItem[]
}

// Utility functions for route management
export const getRouteMetadata = (path: string) => {
  return ROUTE_METADATA[path as keyof typeof ROUTE_METADATA]
}

export const isProtectedRoute = (path: string): boolean => {
  return Object.values(PROTECTED_ROUTES).includes(path as ProtectedRoutePaths)
}

export const isPublicRoute = (path: string): boolean => {
  return Object.values(PUBLIC_ROUTES).includes(path as PublicRoutePaths)
}

export const getRoutesInGroup = (group: keyof typeof ROUTE_GROUPS) => {
  return ROUTE_GROUPS[group]
}

export const checkRouteAccess = (
  path: string, 
  isAuthenticated?: boolean, 
  userRole?: string | number, 
  logoutFunction?: () => void
): { canAccess: boolean; reason?: string; redirectTo?: string } => {
  const metadata = getRouteMetadata(path)
  if (!metadata) return { canAccess: false, reason: 'unknown', redirectTo: '/404' }
  
  if (!metadata.requiresAuth) return { canAccess: true }
  
  if (!isAuthenticated) {
    return { canAccess: false, reason: 'not_authenticated', redirectTo: '/login' }
  }
  
  // Add role-based access control logic here if needed
  return { canAccess: true }
}

export default ROUTES
