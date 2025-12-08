export type WorkLocation = 'office' | 'remote'

export interface WorkRecord {
  id?: string
  employeeId: string
  date: string // ISO date string (YYYY-MM-DD)
  task: string
  workingHours: number
  workLocation: WorkLocation
}

export interface Employee {
  id: string
  firstName: string
  lastName: string
  email?: string
}

export interface WorkRecordCell {
  date: string
  employeeId: string
  record?: WorkRecord
}

export interface WorkDay {
  id: number
  name: string
  isActive: boolean
}

export interface Holiday {
  id: number
  name: string
  isActive: boolean
  date: string
  description: string
}

