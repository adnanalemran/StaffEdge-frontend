'use client'

import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useUserRoles } from '../../../hooks/use-user-roles'
import { type User } from '../data/schema'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { useActiveDepartments } from '@/hooks/useDepartments'
import { useActiveGenders } from '@/features/setup/gender/hooks/useGenders'

const formSchema = z
  .object({
    name: z.string().min(1, 'Name is required.'),
    email: z.string().email('Please enter a valid email address.'),
    phoneNumber: z.string().optional(),
    genderId: z.number().optional(),
    departmentId: z.number().optional(),
    userRole: z.number().optional(),
    hireDate: z.string().optional(),
    probationEndDate: z.string().optional(),
    salary: z.string().optional(),
    employmentType: z.string().optional(),
    isEdit: z.boolean(),
  })

type UserForm = z.infer<typeof formSchema>

type UserActionDialogProps = {
  currentRow: User
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UsersActionDialog({
  currentRow,
  open,
  onOpenChange,
}: UserActionDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = true
  const userId = currentRow?.id

  // Fetch user data when editing
  const { data: userData, isLoading: isLoadingUser } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      if (!userId) return null
      const res = await http.get(`/Users/${userId}`)
      return res?.data
    },
    enabled: isEdit && !!userId && open,
  })


  // Fetch user roles
  const { data: userRoles } = useUserRoles();

  const { data: departments = [], } = useActiveDepartments()
  const { data: genders = [], } = useActiveGenders()



  const form = useForm<UserForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phoneNumber: '',
      genderId: undefined,
      departmentId: undefined,
      userRole: undefined,
      hireDate: '',
      probationEndDate: '',
      salary: '',
      employmentType: '',
      isEdit,
    },
  })

  // Update form when user data is loaded
  useEffect(() => {
    if (isEdit && userData) {
      form.reset({
        name: userData.name || '',
        email: userData.email || '',
        phoneNumber: userData.phoneNumber || '',
        genderId: userData.genderId || undefined,
        departmentId: userData.departmentId || undefined,
        userRole: userData.userRole || undefined,
        hireDate: userData.hireDate || '',
        probationEndDate: userData.probationEndDate || '',
        salary: userData.salary || '',
        employmentType: userData.employmentType || '',
        isEdit,
      })
    } else if (!isEdit) {
      form.reset({
        name: '',
        email: '',
        phoneNumber: '',
        genderId: undefined,
        departmentId: undefined,
        userRole: undefined,
        hireDate: '',
        probationEndDate: '',
        salary: '',
        employmentType: '',
        isEdit,
      })
    }
  }, [userData, isEdit, open, form])



  const updateMutation = useMutation({
    mutationFn: async (data: {
      name: string
      email: string
      phoneNumber?: string
      genderId?: number
      departmentId?: number
      userRole?: number
      hireDate?: string
      probationEndDate?: string
      salary?: string
      employmentType?: string
    }) => {
      if (!userId) throw new Error('User ID is required')
      const payload: any = {
        name: data.name,
        email: data.email,
        phoneNumber: data.phoneNumber || null,
      }
      if (data.genderId !== undefined) {
        payload.genderId = data.genderId
      }
      if (data.departmentId !== undefined) {
        payload.departmentId = data.departmentId
      }
      if (data.userRole !== undefined) {
        payload.userRole = data.userRole
      }
      if (data.hireDate) {
        payload.hireDate = data.hireDate
      }
      if (data.probationEndDate) {
        payload.probationEndDate = data.probationEndDate
      }
      if (data.salary) {
        payload.salary = data.salary
      }
      if (data.employmentType) {
        payload.employmentType = data.employmentType
      }

      return await http.put(`/Users/${userId}`, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['user', userId] })
      toast.success('User updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update user'
      )
    },
  })

  const onSubmit = (values: UserForm) => {
    const payload = {
      name: values.name,
      email: values.email,
      phoneNumber: values.phoneNumber,
      genderId: values.genderId,
      departmentId: values.departmentId,
      userRole: values.userRole,
      hireDate: values.hireDate,
      probationEndDate: values.probationEndDate,
      salary: values.salary,
      employmentType: values.employmentType,
    }

    updateMutation.mutate(payload)
  }

  const isLoading = updateMutation.isPending || isLoadingUser

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        if (!isLoading) {
          form.reset()
          onOpenChange(state)
        }
      }}
    >
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader className='text-start'>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update the user here. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <div className='h-[26.25rem] w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3'>
          <Form {...form}>
            <form
              id='user-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 px-0.5'
            >
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Full name'
                        className='col-span-4'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Email *</FormLabel>
                    <FormControl>
                      <Input
                        type='email'
                        placeholder='john.doe@gmail.com'
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='phoneNumber'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      Phone Number
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='+123456789'
                        className='col-span-4'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='genderId'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Gender</FormLabel>
                    <Select
                      value={field.value?.toString() || ''}
                      onValueChange={(value) =>
                        field.onChange(value ? parseInt(value, 10) : undefined)
                      }
                    >
                      <FormControl>
                        <SelectTrigger className='col-span-4'>
                          <SelectValue placeholder='Select gender' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {genders.map((gender: any) => (
                          <SelectItem
                            key={gender.id}
                            value={gender.id.toString()}
                          >
                            {gender.name || `Gender ${gender.id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='departmentId'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Department</FormLabel>
                    <Select
                      value={field.value?.toString() || ''}
                      onValueChange={(value) =>
                        field.onChange(value ? parseInt(value, 10) : undefined)
                      }
                    >
                      <FormControl>
                        <SelectTrigger className='col-span-4'>
                          <SelectValue placeholder='Select department' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {departments.map((dept: any) => (
                          <SelectItem
                            key={dept.id}
                            value={dept.id.toString()}
                          >
                            {dept.name || `Department ${dept.id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />  <FormField
                control={form.control}
                name='userRole'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Role</FormLabel>
                    <Select
                      value={field.value?.toString()}
                      onValueChange={(value) =>
                        field.onChange(value ? parseInt(value, 10) : undefined)
                      }
                    >
                      <FormControl>
                        <SelectTrigger className='col-span-4'>
                          <SelectValue placeholder='Select role' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {userRoles.map((role: any) => (
                          <SelectItem
                            key={role.id}
                            value={role.id.toString()}
                          >
                            {role.name || `Role ${role.id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='hireDate'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Hire Date</FormLabel>
                    <FormControl>
                      <Input
                        type='date'
                        className='col-span-4'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='probationEndDate'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Probation End Date</FormLabel>
                    <FormControl>
                      <Input
                        type='date'
                        className='col-span-4'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='salary'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Salary</FormLabel>
                    <FormControl>
                      <Input
                        type='text'
                        placeholder='e.g., 50000'
                        className='col-span-4'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='employmentType'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>Employment Type</FormLabel>
                    <FormControl>
                      <Input
                        type='text'
                        placeholder='e.g., Full-time, Part-time'
                        className='col-span-4'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />


            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button type='submit' form='user-form' disabled={isLoading}>
            {isLoading ? 'Updating...' : 'Update User'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
