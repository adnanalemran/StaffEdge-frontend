export interface Document {
  id: number
  title: string
  description?: string
  fileName: string
  fileUrl: string
  fileSize?: number
  fileType?: string
  employeeId?: number
  employeeName?: string
  category?: string
  uploadedBy?: number
  uploadedByName?: string
  createdAt: string
  updatedAt?: string
}

