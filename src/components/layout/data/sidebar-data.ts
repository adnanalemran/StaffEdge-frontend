import {
  LayoutDashboard,
  ListTodo,
  HelpCircle,
  Package,
  Palette,
  Settings,
  Lock,
  UserCog,
  Users,
  Command,
  Clock,
  Calendar,
  CalendarDays,
  Cog,
  Building2,
  FileText,
  UserSearch,
  Megaphone,
  Sparkles,
  FileSpreadsheet,
  Code,
  MessageCircle,
} from 'lucide-react'
import { type SidebarData } from '../types'

// Role constants
export const USER_ROLES = {
  ADMIN: 1,
  EMPLOYEE: 2,
  UNKNOWN: 3,
  UNAUTHORIZED: 4,
} as const

// Base sidebar data
const baseSidebarData: SidebarData = {
  user: {
    name: 'hello',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/staffedge.jpg',
  },
  teams: [
    {
      name: 'StaffEdge',
      logo: Command,
      plan: 'Staff Management System',
    }
  ],
  navGroups: [
    {
      title: 'Overview',
      items: [
        {
          title: 'Dashboard',
          url: '/',
          icon: LayoutDashboard,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
        {
          title: 'Bookmarks',
          url: '/apps',
          icon: Package,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
        {
          title: 'AI Assistant',
          url: '/ai-assistant',
          icon: Sparkles,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
        {
          title: 'Chats',
          url: '/chats',
          icon: MessageCircle,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
      ],
    },
    {
      title: 'Employee Management',
      items: [
        {
          title: 'Employee Directory',
          url: '/employee-directory',
          icon: UserSearch,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
        {
          title: 'Users',
          url: '/users',
          icon: Users,
          roles: [USER_ROLES.ADMIN],
        },
        {
          title: 'Departments',
          url: '/departments',
          icon: Building2,
          roles: [USER_ROLES.ADMIN],
        },
      ],
    },
    {
      title: 'Time & Attendance',
      items: [
        {
          title: 'Attendance',
          url: '/attendance',
          icon: Clock,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
        {
          title: 'Work Sheet',
          url: '/worksheet',
          icon: Clock,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
        {
          title: 'Leave Management',
          icon: CalendarDays,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
          items: [
            {
              title: 'Leave Balance',
              url: '/leave/leave-type',
              roles: [USER_ROLES.ADMIN],
            },
            {
              title: 'Leave Requests',
              url: '/leave/leave-manage',
              roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
            },
          ],
        },
        {
          title: 'Holidays',
          url: '/holiday',
          icon: Calendar,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
      ],
    },
    {
      title: 'Resources',
      items: [
        {
          title: 'Announcements',
          url: '/announcements',
          icon: Megaphone,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
      ],
    },
    {
      title: 'Administration',
      items: [
        {
          title: 'Reports',
          url: '/reports',
          icon: FileText,
          roles: [USER_ROLES.ADMIN],
        },
        {
          title: 'Data Import/Export',
          url: '/worksheet-import-export',
          icon: FileSpreadsheet,
          roles: [USER_ROLES.ADMIN],
        },
        {
          title: 'API Integration',
          url: '/api-integration',
          icon: Code,
          roles: [USER_ROLES.ADMIN],
        },
        {
          title: 'Setup',
          icon: Cog,
          roles: [USER_ROLES.ADMIN],
          items: [
            {
              title: 'Work Days',
              url: '/setup/workday',
              roles: [USER_ROLES.ADMIN],
            },
            {
              title: 'Genders',
              url: '/setup/genders',
              roles: [USER_ROLES.ADMIN],
            },
          ],
        },
      ],
    },
    {
      title: 'Personal',
      items: [
        {
          title: 'Tasks',
          url: '/tasks',
          icon: ListTodo,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
      ],
    },
    {
      title: 'Settings & Support',
      items: [
        {
          title: 'Settings',
          icon: Settings,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
          items: [
            {
              title: 'Profile',
              url: '/settings',
              icon: UserCog,
              roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
            },
            {
              title: 'Security',
              url: '/settings/security',
              icon: Lock,
              roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
            },
            {
              title: 'Appearance',
              url: '/settings/appearance',
              icon: Palette,
              roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
            }
          ],
        },
        {
          title: 'Help Center',
          url: '/help-center',
          icon: HelpCircle,
          roles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
        },
      ],
    },
  ],
}

// Function to filter sidebar data based on user role
export function getSidebarDataByRole(userRole: number | null | undefined): SidebarData {
  if (!userRole) {
    // If no role, return minimal sidebar (only Settings)
    return {
      ...baseSidebarData,
      navGroups: [
        {
          title: 'Settings & Support',
          items: [
            {
              title: 'Settings',
              icon: Settings,
              roles: [],
              items: [
                {
                  title: 'Profile',
                  url: '/settings',
                  icon: UserCog,
                  roles: [],
                },
                {
                  title: 'Security',
                  url: '/settings/security',
                  icon: Lock,
                  roles: [],
                },
              ],
            },
            {
              title: 'Help Center',
              url: '/help-center',
              icon: HelpCircle,
              roles: [],
            },
          ],
        },
      ],
    }
  }

  // Filter function for items
  const filterItems = (items: any[]): any[] => {
    return items
      .filter((item) => {
        // If item has roles array, check if user role is included
        if (item.roles && Array.isArray(item.roles)) {
          return item.roles.includes(userRole)
        }
        // If no roles specified, include it (for backward compatibility)
        return true
      })
      .map((item) => {
        // Recursively filter nested items
        if (item.items && Array.isArray(item.items)) {
          return {
            ...item,
            items: filterItems(item.items),
          }
        }
        return item
      })
      .filter((item) => {
        // Remove parent items if they have no visible children
        if (item.items && Array.isArray(item.items) && item.items.length === 0) {
          return false
        }
        return true
      })
  }

  // Filter nav groups
  const filteredNavGroups = baseSidebarData.navGroups
    .map((group) => ({
      ...group,
      items: filterItems(group.items),
    }))
    .filter((group) => group.items.length > 0) // Remove empty groups

  return {
    ...baseSidebarData,
    navGroups: filteredNavGroups,
  }
}

// Export default sidebar data (for backward compatibility)
export const sidebarData = baseSidebarData
