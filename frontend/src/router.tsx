import React from "react";
import { createBrowserRouter } from "react-router-dom";
import AppLayout from "./layout/AppLayout";
import Home from "./pages/Dashboard/Home";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import Calendar from "./pages/Calendar";
import Blank from "./pages/Blank";
import UserProfiles from "./pages/UserProfiles";
import FormElements from "./pages/Forms/FormElements";
import BasicTables from "./pages/Tables/BasicTables";
import Alerts from "./pages/UiElements/Alerts";
import Avatars from "./pages/UiElements/Avatars";
import Badges from "./pages/UiElements/Badges";
import Buttons from "./pages/UiElements/Buttons";
import Images from "./pages/UiElements/Images";
import Videos from "./pages/UiElements/Videos";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import IconGallery from "./pages/UiElements/IconGallery";
import TimeSheet from "./pages/custom/TimeSheet/TimeSheet";
import HolidayManagement from "./pages/custom/HolidayManagement/HolidayManagement";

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
  ERROR_404: '/404',
  NOT_FOUND: '*',
} as const

// Route Groups
export const ALL_ROUTES = {
  LOGIN: ROUTES.LOGIN,
  SIGNUP: ROUTES.SIGNUP,
  ERROR_404: ROUTES.ERROR_404,
  NOT_FOUND: ROUTES.NOT_FOUND,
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
  },
  [ROUTES.TIME_SHEET]: {
    title: 'Time Sheet',
    breadcrumb: 'Time Sheet',
    icon: 'TableIcon',
  },
  [ROUTES.HOLIDAY_MANAGEMENT]: {
    title: 'Holiday Management',
    breadcrumb: 'Holiday Management',
    icon: 'CalenderIcon',
  },
  [ROUTES.CALENDAR]: {
    title: 'Calendar',
    breadcrumb: 'Calendar',
    icon: 'CalenderIcon',
  },
  [ROUTES.PROFILE]: {
    title: 'User Profile',
    breadcrumb: 'Profile',
    icon: 'UserCircleIcon',
  },
  [ROUTES.FORM_ELEMENTS]: {
    title: 'Form Elements',
    breadcrumb: 'Forms / Form Elements',
    icon: 'ListIcon',
  },
  [ROUTES.BASIC_TABLES]: {
    title: 'Basic Tables',
    breadcrumb: 'Tables / Basic Tables',
    icon: 'TableIcon',
  },
  [ROUTES.ALERTS]: {
    title: 'Alerts',
    breadcrumb: 'UI Elements / Alerts',
    icon: 'BoxCubeIcon',
  },
  [ROUTES.AVATARS]: {
    title: 'Avatars',
    breadcrumb: 'UI Elements / Avatars',
    icon: 'BoxCubeIcon',
  },
  [ROUTES.BADGES]: {
    title: 'Badges',
    breadcrumb: 'UI Elements / Badges',
    icon: 'BoxCubeIcon',
  },
  [ROUTES.BUTTONS]: {
    title: 'Buttons',
    breadcrumb: 'UI Elements / Buttons',
    icon: 'BoxCubeIcon',
  },
  [ROUTES.IMAGES]: {
    title: 'Images',
    breadcrumb: 'UI Elements / Images',
    icon: 'BoxCubeIcon',
  },
  [ROUTES.VIDEOS]: {
    title: 'Videos',
    breadcrumb: 'UI Elements / Videos',
    icon: 'BoxCubeIcon',
  },
  [ROUTES.LINE_CHART]: {
    title: 'Line Chart',
    breadcrumb: 'Charts / Line Chart',
    icon: 'PieChartIcon',
  },
  [ROUTES.BAR_CHART]: {
    title: 'Bar Chart',
    breadcrumb: 'Charts / Bar Chart',
    icon: 'PieChartIcon',
  },
  [ROUTES.BLANK]: {
    title: 'Blank Page',
    breadcrumb: 'Pages / Blank Page',
    icon: 'PageIcon',
  },
  [ROUTES.ICONS]: {
    title: 'Icons',
    breadcrumb: 'Icons',
    icon: 'BoxCubeIcon',
  },
  [ROUTES.LOGIN]: {
    title: 'Sign In',
    breadcrumb: 'Sign In',
  },
  [ROUTES.SIGNUP]: {
    title: 'Sign Up',
    breadcrumb: 'Sign Up',
  },
} as const

// Type definitions
export type RoutePaths = typeof ROUTES[keyof typeof ROUTES]

export interface NavItem {
  name: string
  icon: React.ReactElement
  path?: string
  subItems?: Array<{ name: string; path: string }>
}

// Utility functions for route management
export const getRouteMetadata = (path: string) => {
  return ROUTE_METADATA[path as keyof typeof ROUTE_METADATA]
}

export const getRoutesInGroup = (group: keyof typeof ROUTE_GROUPS) => {
  return ROUTE_GROUPS[group]
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <NotFound />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/time-sheet",
        element: <TimeSheet />,
      },
      {
        path: "/holiday-management",
        element: <HolidayManagement />,
      },
      {
        path: "/profile",
        element: <UserProfiles />,
      },
      {
        path: "/calendar",
        element: <Calendar />,
      },
      {
        path: "/blank",
        element: <Blank />,
      },
      {
        path: "/icons",
        element: <IconGallery />,
      },
      {
        path: "/form-elements",
        element: <FormElements />,
      },
      {
        path: "/basic-tables",
        element: <BasicTables />,
      },
      {
        path: "/alerts",
        element: <Alerts />,
      },
      {
        path: "/avatars",
        element: <Avatars />,
      },
      {
        path: "/badges",
        element: <Badges />,
      },
      {
        path: "/buttons",
        element: <Buttons />,
      },
      {
        path: "/images",
        element: <Images />,
      },
      {
        path: "/videos",
        element: <Videos />,
      },
      {
        path: "/line-chart",
        element: <LineChart />,
      },
      {
        path: "/bar-chart",
        element: <BarChart />,
      },
    ],
  },
  {
    path: "/login",
    element: <SignIn />,
  },
  {
    path: "/signup",
    element: <SignUp />,
  },
  {
    path: "/404",
    element: <NotFound />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
