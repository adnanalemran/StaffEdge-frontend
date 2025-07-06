import {
  IconCash,
  IconUsersGroup,
  IconUserShield,
} from '@tabler/icons-react'

export const userTypes = [
  {
    label: 'Admin',
    value: 'Admin',
    icon: IconUserShield,
  },
  {
    label: 'User',
    value: 'User',
    icon: IconUsersGroup,
  },
  {
    label: 'Guest',
    value: 'Guest',
    icon: IconCash,
  },
] as const
