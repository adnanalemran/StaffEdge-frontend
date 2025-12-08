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
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { type Department } from '../types'

const formSchema = z.object({
  name: z.string().min(1, 'Department name is required.'),
  description: z.string().optional(),
  managerId: z.number().optional(),
  isActive: z.boolean().default(true),
})

type DepartmentForm = z.infer<typeof formSchema>

type DepartmentDialogProps = {
  department?: Department
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DepartmentDialog({
  department,
  open,
  onOpenChange,
}: DepartmentDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = !!department
  const departmentId = department?.id

  // Fetch users for manager selection
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await http.get('/Users')
      return res?.data || []
    },
  })

  const form = useForm<DepartmentForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      managerId: undefined,
      isActive: true,
    },
  })

  useEffect(() => {
    if (isEdit && department) {
      form.reset({
        name: department.name || '',
        description: department.description || '',
        managerId: department.managerId || undefined,
        isActive: department.isActive ?? true,
      })
    } else {
      form.reset({
        name: '',
        description: '',
        managerId: undefined,
        isActive: true,
      })
    }
  }, [department, isEdit, open, form])

  const createMutation = useMutation({
    mutationFn: async (data: DepartmentForm) => {
      return await http.post('/Department', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      toast.success('Department created successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to create department'
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: DepartmentForm) => {
      if (!departmentId) throw new Error('Department ID is required')
      return await http.put(`/Department/${departmentId}`, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      queryClient.invalidateQueries({ queryKey: ['department', departmentId] })
      toast.success('Department updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update department'
      )
    },
  })

  const onSubmit = (values: DepartmentForm) => {
    if (isEdit) {
      updateMutation.mutate(values)
    } else {
      createMutation.mutate(values)
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending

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
          <DialogTitle>
            {isEdit ? 'Edit Department' : 'Add New Department'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the department information here.'
              : 'Create a new department here. Click save when you&apos;re done.'}
          </DialogDescription>
        </DialogHeader>
        <div className='max-h-[26.25rem] w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3'>
          <Form {...form}>
            <form
              id='department-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 px-0.5'
            >
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='e.g., Human Resources'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='description'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Department description...'
                        className='resize-none'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='managerId'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Manager</FormLabel>
                    <Select
                      value={field.value?.toString()}
                      onValueChange={(value) =>
                        field.onChange(value ? parseInt(value, 10) : undefined)
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select a manager (optional)' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {users.map((user: any) => (
                          <SelectItem
                            key={user.id}
                            value={user.id.toString()}
                          >
                            {user.name || user.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='isActive'
                render={({ field }) => (
                  <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                    <div className='space-y-0.5'>
                      <FormLabel className='text-base'>Active Status</FormLabel>
                      <div className='text-sm text-muted-foreground'>
                        Enable or disable this department
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button
            type='submit'
            form='department-form'
            disabled={isLoading}
          >
            {isLoading
              ? isEdit
                ? 'Updating...'
                : 'Creating...'
              : isEdit
                ? 'Update Department'
                : 'Create Department'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

