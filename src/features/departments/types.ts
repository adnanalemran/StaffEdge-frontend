export interface Department {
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

