export interface Bookmark {
  id: number
  title: string
  url: string
  description?: string
  icon?: string
  category?: string
  order?: number
  createdAt?: string
  updatedAt?: string
}

export type BookmarkSortOption = 'asc' | 'desc' | 'recent' | 'oldest'

