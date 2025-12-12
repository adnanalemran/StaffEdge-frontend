import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import * as genderService from "../Service/GenderService"

export function useGenders() {
  return useQuery({
    queryKey: ['genders'],
    queryFn: genderService.getGenders,
  })
}

export function useActiveGenders() {
  return useQuery({
    queryKey: ['active-genders'],
    queryFn: genderService.getActiveGenders,
  })
}

export function useGender(id: string | number) {
  return useQuery({
    queryKey: ['genders', id],
    queryFn: () => genderService.getGenderById(id),
    enabled: !!id,
  })
}

export function useCreateGender() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: genderService.createGender,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['genders'] })
      queryClient.invalidateQueries({ queryKey: ['active-genders'] })
    },
  })
}

export function useUpdateGender() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: { name: string } }) =>
      genderService.updateGender(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['genders', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['genders'] })
      queryClient.invalidateQueries({ queryKey: ['active-genders'] })
    },
  })
}

export function useDeleteGender() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: genderService.deleteGender,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['genders'] })
      queryClient.invalidateQueries({ queryKey: ['active-genders'] })
    },
  })
}
