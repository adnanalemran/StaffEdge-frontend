import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import http from '@/hooks/http'
import { userListSchema, type User } from '../data/schema'

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async (): Promise<User[]> => {
      try {
        const response = await http.get('/api/user/getall')
        const users = response.data.data || []
        
        // Validate the response data with our schema
        const validatedUsers = userListSchema.parse(users)
        return validatedUsers
      } catch (error: any) {
        console.error('Error fetching users:', error)
        toast.error('Failed to fetch users')
        throw error
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  })
} 