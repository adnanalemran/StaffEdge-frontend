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
import { LeaveBalance } from './columns'
import { useEffect } from 'react'

const formSchema = z.object({
  userId: z.string().min(1, 'User is required.'),
  name: z.string().min(1, 'Leave balance name is required.'),
  description: z.string().optional(),
  totalDays: z.string().min(1, 'Total days is required.'),
})

type LeaveBalanceForm = z.infer<typeof formSchema>

type LeaveBalanceDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leaveBalance?: LeaveBalance | null
}

export function LeaveBalanceDialog({
  open,
  onOpenChange,
  leaveBalance,
}: LeaveBalanceDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = !!leaveBalance

  const { data: users = [] } = useQuery({
    queryKey: ['Users'],
    queryFn: async () => {
      const res = await http.get('/Users')
      return res?.data || []
    },
  })

  const form = useForm<LeaveBalanceForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: '',
      name: '',
      description: '',
      totalDays: '',
    },
  })

  useEffect(() => {
    if (leaveBalance) {
      form.reset({
        userId: leaveBalance.userId?.toString() || '',
        name: leaveBalance.name,
        description: leaveBalance.description || '',
        totalDays: leaveBalance.totalDays?.toString() || '',
      })
    } else {
      form.reset({
        userId: '',
        name: '',
        description: '',
        totalDays: '',
      })
    }
  }, [leaveBalance, form])

  const createMutation = useMutation({
    mutationFn: async (data: LeaveBalanceForm) => {
      const payload = {
        ...data,
        userId: parseInt(data.userId, 10),
        totalDays: parseInt(data.totalDays, 10),
      }
      return await http.post('/LeaveBalance', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['LeaveBalance'] })
      toast.success('Leave balance added successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to add leave balance'
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: LeaveBalanceForm) => {
      if (!leaveBalance?.id) throw new Error('Leave balance ID is required')
      const payload = {
        ...data,
        userId: parseInt(data.userId, 10),
        totalDays: parseInt(data.totalDays, 10),
      }
      return await http.put(`/LeaveBalance/${leaveBalance.id}`, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['LeaveBalance'] })
      toast.success('Leave balance updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update leave balance'
      )
    },
  })

  const onSubmit = (values: LeaveBalanceForm) => {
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
            {isEdit ? 'Edit' : 'Add'} Leave Balance
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the leave balance information.'
              : 'Add a new leave balance to the system.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='leave-balance-form'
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
              name='totalDays'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Days *</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Enter total number of days'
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
          <Button type='submit' form='leave-balance-form' disabled={isLoading}>
            {isLoading
              ? isEdit
                ? 'Updating...'
                : 'Adding...'
              : isEdit
                ? 'Update'
                : 'Add'}{' '}
            Leave Balance <Send />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
