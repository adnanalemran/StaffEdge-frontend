export interface Department {
  [x: string]: any
  id: number
  name: string
  description?: string
  managerId?: number
  managerName?: string
  employeeCount?: number
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

