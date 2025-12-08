export interface Announcement {
  id: number
  title: string
  content: string
  authorId: number
  authorName?: string
  priority: 'low' | 'medium' | 'high'
  isActive: boolean
  targetAudience?: 'all' | 'admin' | 'employee'
  createdAt: string
  updatedAt?: string
}

