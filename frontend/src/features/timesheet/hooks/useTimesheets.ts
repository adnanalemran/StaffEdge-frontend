import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/hooks/http'
import { Timesheet } from '../types'
import { toast } from 'sonner'

// Types for API requests
interface CreateTimesheetData {
  date: string
  workingHours: number
  task: string
  comment?: string
  category: number
}

interface UpdateTimesheetData extends CreateTimesheetData {
  id: number
}

// Query keys
export const timesheetKeys = {
  all: ['timesheets'] as const,
  lists: () => [...timesheetKeys.all, 'list'] as const,
  list: (filters: string) => [...timesheetKeys.lists(), { filters }] as const,
  details: () => [...timesheetKeys.all, 'detail'] as const,
  detail: (id: number) => [...timesheetKeys.details(), id] as const,
}

// Fetch timesheets
export function useTimesheets() {
  return useQuery({
    queryKey: timesheetKeys.lists(),
    queryFn: async (): Promise<Timesheet[]> => {
      const response = await http.get('/api/timesheet/getall')
      return response.data.data || []
    },
  })
}

// Fetch timesheet by ID
export function useTimesheet(id: number) {
  return useQuery({
    queryKey: timesheetKeys.detail(id),
    queryFn: async (): Promise<Timesheet> => {
      const response = await http.get(`/api/timesheet/getbyid/${id}`)
      return response.data.data
    },
    enabled: !!id,
  })
}

// Create timesheet mutation
export function useCreateTimesheet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateTimesheetData): Promise<Timesheet> => {
      const response = await http.post('/api/timesheet/create', data)
      return response.data.data
    },
    onSuccess: () => {
      // Invalidate and refetch timesheets
      queryClient.invalidateQueries({ queryKey: timesheetKeys.lists() })
      toast.success('Timesheet created successfully!')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create timesheet')
    },
  })
}

// Update timesheet mutation
export function useUpdateTimesheet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateTimesheetData): Promise<Timesheet> => {
      const response = await http.put(`/api/timesheet/update/${data.id}`, data)
      return response.data
    },
    onSuccess: (updatedTimesheet) => {
      // Update the specific timesheet in cache
      queryClient.setQueryData(timesheetKeys.detail(updatedTimesheet.id), updatedTimesheet)
      // Invalidate and refetch timesheets list
      queryClient.invalidateQueries({ queryKey: timesheetKeys.lists() })
      toast.success('Timesheet updated successfully!')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update timesheet')
    },
  })
}

// Delete timesheet mutation
export function useDeleteTimesheet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number): Promise<void> => {
      await http.delete(`/api/timesheet/delete/${id}`)
    },
    onSuccess: (_, deletedId) => {
      // Remove the specific timesheet from cache
      queryClient.removeQueries({ queryKey: timesheetKeys.detail(deletedId) })
      // Invalidate and refetch timesheets list
      queryClient.invalidateQueries({ queryKey: timesheetKeys.lists() })
      toast.success('Timesheet deleted successfully!')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete timesheet')
    },
  })
} 