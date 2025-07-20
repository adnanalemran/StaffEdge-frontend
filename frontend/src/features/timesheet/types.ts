export interface Timesheet {
  id: number
  date: string
  workingHours: number
  task: string
  comment?: string
  category: number // Backend sends enum as number
  userId: number
  user?: {
    name: string
    email: string
  }
  createdDate: string
  updatedDate?: string
}

// Map enum values to display strings
export const categoryDisplayMap = {
  1: 'Absent',
  2: 'Present', 
  3: 'Leave'
} as const

// Map category strings to enum values
export const categoryMap = {
  'Present': 2,
  'Absent': 1,
  'Leave': 3
} as const

export type CategoryDisplay = keyof typeof categoryDisplayMap
export type CategoryValue = keyof typeof categoryMap 