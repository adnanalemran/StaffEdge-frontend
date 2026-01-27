import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { LeaveBalance as LeaveType } from './columns'
import { useEffect } from 'react'

const formSchema = z.object({
  userId: z.string().min(1, 'User is required.'),
  name: z.string().min(1, 'Leave type name is required.'),
  description: z.string().optional(),
  days: z.string().min(1, 'Days is required.'),
})

type LeaveTypeForm = z.infer<typeof formSchema>

type LeaveTypeDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leaveType?: LeaveType | null
}

export function LeaveTypeDialog({
  open,
  onOpenChange,
  leaveType,
}: LeaveTypeDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = !!leaveType

  const { data: users = [] } = useQuery({
    queryKey: ['Users'],
    queryFn: async () => {
      const res = await http.get('/Users')
      return res?.data || []
    },
  })

  const form = useForm<LeaveTypeForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: '',
      name: '',
      description: '',
      days: '',
    },
  })

  useEffect(() => {
    if (leaveType) {
      form.reset({
        userId: leaveType.userId?.toString() || '',
        name: leaveType.name,
        description: leaveType.description || '',
        days: leaveType.totalDays?.toString() || '',
      })
    } else {
      form.reset({
        userId: '',
        name: '',
        description: '',
        days: '',
      })
    }
  }, [leaveType, form])

  const createMutation = useMutation({
    mutationFn: async (data: LeaveTypeForm) => {
      const payload = {
        ...data,
        userId: parseInt(data.userId, 10),
        days: parseInt(data.days, 10),
      }
      return await http.post('/LeaveType', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['LeaveType'] })
      toast.success('Leave type added successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to add leave type'
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: LeaveTypeForm) => {
      if (!leaveType?.id) throw new Error('Leave type ID is required')
      const payload = {
        ...data,
        userId: parseInt(data.userId, 10),
        days: parseInt(data.days, 10),
      }
      return await http.put(`/LeaveType/${leaveType.id}`, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['LeaveType'] })
      toast.success('Leave type updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update leave type'
      )
    },
  })

  const onSubmit = (values: LeaveTypeForm) => {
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
        if (!state) {
          form.reset()
        }
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='text-start'>
          <DialogTitle>
            {isEdit ? 'Edit' : 'Add'} Leave Type
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the leave type information.'
              : 'Add a new leave type to the system.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='leave-type-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='userId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select employee' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {users.map((user: any) => (
                        <SelectItem
                          key={user.id}
                          value={user.id.toString()}
                        >
                          {user.name}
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
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., Casual Leave, Sick Leave' {...field} />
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
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Add a description'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='days'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days *</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Enter number of days'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter className='gap-y-2'>
          <DialogClose asChild>
            <Button variant='outline' disabled={isLoading}>
              Cancel
            </Button>
          </DialogClose>
          <Button type='submit' form='leave-type-form' disabled={isLoading}>
            {isLoading
              ? isEdit
                ? 'Updating...'
                : 'Adding...'
              : isEdit
                ? 'Update'
                : 'Add'}{' '}
            Leave Type <Send />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

