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
import { PasswordInput } from '@/components/password-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { type User } from '../data/schema'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'

const formSchema = z
  .object({
    name: z.string().min(1, 'Name is required.'),
    email: z.string().email('Please enter a valid email address.'),
    phoneNumber: z.string().optional(),
    userRole: z.number().optional(),
    password: z.string().transform((pwd) => pwd.trim()).optional(),
    confirmPassword: z.string().transform((pwd) => pwd.trim()).optional(),
    isEdit: z.boolean(),
  })
  .refine(
    (data) => {
      if (data.isEdit && !data.password) return true
      if (!data.isEdit) return data.password && data.password.length > 0
      return true
    },
    {
      message: 'Password is required for new users.',
      path: ['password'],
    }
  )
  .refine(
    ({ isEdit, password }) => {
      if (isEdit && !password) return true
      if (!password) return true
      return password.length >= 8
    },
    {
      message: 'Password must be at least 8 characters long.',
      path: ['password'],
    }
  )
  .refine(
    ({ isEdit, password, confirmPassword }) => {
      if (isEdit && !password) return true
      if (!password) return true
      return password === confirmPassword
    },
    {
      message: "Passwords don't match.",
      path: ['confirmPassword'],
    }
  )

type UserForm = z.infer<typeof formSchema>

type UserActionDialogProps = {
  currentRow?: User
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UsersActionDialog({
  currentRow,
  open,
  onOpenChange,
}: UserActionDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = !!currentRow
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
  const { data: userRoles = [] } = useQuery({
    queryKey: ['userRoles'],
    queryFn: async () => {
      try {
        const res = await http.get('/UserRoles')
        return res?.data || []
      } catch (error) {
        // If UserRoles endpoint doesn't exist, return default roles
        return [
          { id: 1, name: 'Admin' },
          { id: 2, name: 'Employee' },
          { id: 3, name: 'Unknown' },
          { id: 4, name: 'UnAuthorized' },
        ]
      }
    },
  })

  const form = useForm<UserForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phoneNumber: '',
      userRole: undefined,
      password: '',
      confirmPassword: '',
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
        userRole: userData.userRole || undefined,
        password: '',
        confirmPassword: '',
        isEdit,
      })
    } else if (!isEdit) {
      form.reset({
        name: '',
        email: '',
        phoneNumber: '',
        userRole: undefined,
        password: '',
        confirmPassword: '',
        isEdit,
      })
    }
  }, [userData, isEdit, open, form])

  const createMutation = useMutation({
    mutationFn: async (data: {
      name: string
      email: string
      phoneNumber?: string
      userRole?: number
      password?: string
    }) => {
      const payload: any = {
        name: data.name,
        email: data.email,
        phoneNumber: data.phoneNumber || null,
      }
      if (data.userRole) {
        payload.userRole = data.userRole
      }
      if (data.password) {
        payload.password = data.password
      }
      return await http.post('/Users', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User created successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to create user'
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: {
      name: string
      email: string
      phoneNumber?: string
      userRole?: number
      password?: string
    }) => {
      if (!userId) throw new Error('User ID is required')
      const payload: any = {
        name: data.name,
        email: data.email,
        phoneNumber: data.phoneNumber || null,
      }
      if (data.userRole !== undefined) {
        payload.userRole = data.userRole
      }
      if (data.password) {
        payload.password = data.password
      }
      return await http.post(`/Users/${userId}`, payload)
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
      userRole: values.userRole,
      password: values.password,
    }

    if (isEdit) {
      updateMutation.mutate(payload)
    } else {
      createMutation.mutate(payload)
    }
  }

  const isPasswordTouched = !!form.formState.dirtyFields.password
  const isLoading =
    createMutation.isPending || updateMutation.isPending || isLoadingUser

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
          <DialogTitle>{isEdit ? 'Edit User' : 'Add New User'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the user here. '
              : 'Create new user here. '}
            Click save when you&apos;re done.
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
                name='password'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      Password {isEdit ? '(optional)' : '*'}
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder={
                          isEdit
                            ? 'Leave empty to keep current'
                            : 'e.g., S3cur3P@ssw0rd'
                        }
                        className='col-span-4'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              {!isEdit && (
                <FormField
                  control={form.control}
                  name='confirmPassword'
                  render={({ field }) => (
                    <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                      <FormLabel className='col-span-2 text-end'>
                        Confirm Password *
                      </FormLabel>
                      <FormControl>
                        <PasswordInput
                          disabled={!isPasswordTouched}
                          placeholder='e.g., S3cur3P@ssw0rd'
                          className='col-span-4'
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormMessage className='col-span-4 col-start-3' />
                    </FormItem>
                  )}
                />
              )}
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button type='submit' form='user-form' disabled={isLoading}>
            {isLoading
              ? isEdit
                ? 'Updating...'
                : 'Creating...'
              : isEdit
                ? 'Update User'
                : 'Create User'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
