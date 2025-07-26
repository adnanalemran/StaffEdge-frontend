import { createBrowserRouter } from 'react-router'
import NotFound from './pages/OtherPage/NotFound'

const router = createBrowserRouter([
  // Auth routes
  {
    path: '/login',
    lazy: async () => ({
      Component: (await import('./pages/AuthPages/SignIn')).default,
    }),
  },
  {
    path: '/signup',
    lazy: async () => ({
      Component: (await import('./pages/AuthPages/SignUp')).default,
    }),
  },

  // Main routes
  {
    path: '/',
    lazy: async () => {
      const AppShell = await import('./layout/AppLayout')
      return { Component: AppShell.default }
    },
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('./pages/Dashboard/Home')).default,
        }),
      },
      {
        path: 'time-sheet',
        lazy: async () => ({
          Component: (await import('./pages/custom/TimeSheet/TimeSheet')).default,
        }),
      },
      {
        path: 'holiday-management',
        lazy: async () => ({
          Component: (await import('./components/wrappers/ProtectedHolidayManagement')).default,
        }),
      },
      {
        path: 'profile',
        lazy: async () => ({
          Component: (await import('./pages/UserProfiles')).default,
        }),
      },
      {
        path: 'calendar',
        lazy: async () => ({
          Component: (await import('./pages/Calendar')).default,
        }),
      },
      {
        path: 'blank',
        lazy: async () => ({
          Component: (await import('./pages/Blank')).default,
        }),
      },
      {
        path: 'icons',
        lazy: async () => ({
          Component: (await import('./icons/IconGallery')).default,
        }),
      },
      {
        path: 'form-elements',
        lazy: async () => ({
          Component: (await import('./pages/Forms/FormElements')).default,
        }),
      },
      {
        path: 'basic-tables',
        lazy: async () => ({
          Component: (await import('./pages/Tables/BasicTables')).default,
        }),
      },
      {
        path: 'alerts',
        lazy: async () => ({
          Component: (await import('./pages/UiElements/Alerts')).default,
        }),
      },
      {
        path: 'avatars',
        lazy: async () => ({
          Component: (await import('./pages/UiElements/Avatars')).default,
        }),
      },
      {
        path: 'badges',
        lazy: async () => ({
          Component: (await import('./pages/UiElements/Badges')).default,
        }),
      },
      {
        path: 'buttons',
        lazy: async () => ({
          Component: (await import('./pages/UiElements/Buttons')).default,
        }),
      },
      {
        path: 'images',
        lazy: async () => ({
          Component: (await import('./pages/UiElements/Images')).default,
        }),
      },
      {
        path: 'videos',
        lazy: async () => ({
          Component: (await import('./pages/UiElements/Videos')).default,
        }),
      },
      {
        path: 'line-chart',
        lazy: async () => ({
          Component: (await import('./pages/Charts/LineChart')).default,
        }),
      },
      {
        path: 'bar-chart',
        lazy: async () => ({
          Component: (await import('./pages/Charts/BarChart')).default,
        }),
      },
    ],
  },

  // Error routes
  { path: '/404', Component: NotFound },

  // Fallback 404 route
  { path: '*', Component: NotFound },
])

export default router
