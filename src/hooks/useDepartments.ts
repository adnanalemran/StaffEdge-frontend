import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import * as departmentService from "../services/DepermentService"

export function useDepartments() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentService.getDepartments,
  })
  
  return { data, isLoading, error }
}

export function useActiveDepartments() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['active-departments'],
    queryFn: departmentService.getActiveDepartments,
  })
  
  return { data, isLoading, error }
}

export function useDepartment(id: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['departments', id],
    queryFn: () => departmentService.getDepartmentById(id),
    enabled: !!id,
  })
  
  return { data, isLoading, error }
} 


export function useCreateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: departmentService.createDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      queryClient.invalidateQueries({ queryKey: ['active-departments'] })
    },
  })
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      departmentService.updateDepartment(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['departments', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      queryClient.invalidateQueries({ queryKey: ['active-departments'] })
    },
  })
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: departmentService.deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      queryClient.invalidateQueries({ queryKey: ['active-departments'] })
    },
  })
}
