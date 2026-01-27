import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarPlus, Send, Calendar as CalendarIcon } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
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
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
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
import { useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { AutoDescriptionButton } from '@/components/auto-description-button'

const formSchema = z.object({
  leaveBalanceId: z.string().min(1, 'Leave balance is required.'),
  startDate: z
    .union([z.date(), z.undefined()])
    .refine((date) => date !== undefined, {
      message: 'Start date is required.',
    }),
  endDate: z
    .union([z.date(), z.undefined()])
    .refine((date) => date !== undefined, {
      message: 'End date is required.',
    }),
  reason: z.string().min(1, 'Reason is required.'),
  description: z.string().optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return data.endDate >= data.startDate
  }
  return true
}, {
  message: 'End date must be after or equal to start date.',
  path: ['endDate'],
})

type LeaveForm = z.infer<typeof formSchema>

type ApplyLeaveDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApplyLeaveDialog({
  open,
  onOpenChange,
}: ApplyLeaveDialogProps) {
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.id

  // Get current user's leave balances only (using balance API)
  const { data: leaveBalanceResponse } = useQuery({
    queryKey: ['UserLeaveBalance', userId],
    queryFn: async () => {
      if (!userId) {
        throw new Error('User ID is required')
      }
      const res = await http.get(`/Leave/balance?userId=${userId}`)
      // Response format: { userId, balances: [...] }
      return res?.data || {}
    },
    enabled: !!userId, // Only run query if userId exists
  })
  
  // Only show balances that the user has
  const userLeaveBalances = leaveBalanceResponse?.balances || leaveBalanceResponse?.Balances || []

  const form = useForm<LeaveForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      leaveBalanceId: '',
      startDate: undefined,
      endDate: undefined,
      reason: '',
      description: '',
    },
  })

  const startDate = form.watch('startDate')
  const endDate = form.watch('endDate')
  const selectedLeaveBalanceId = form.watch('leaveBalanceId')

  // Get available balance for selected leave balance
  const selectedBalance = userLeaveBalances.find((bal: any) => {
    const balanceId = bal.leaveBalanceId || bal.LeaveBalanceId || bal.id
    return balanceId === parseInt(selectedLeaveBalanceId || '0', 10)
  })

  useEffect(() => {
    if (startDate && endDate) {
      // Calculate days for validation if needed
      differenceInDays(endDate, startDate) + 1
    }
  }, [startDate, endDate])

  const mutation = useMutation({
    mutationFn: async (data: {
      leaveBalanceId: number
      startDate: string
      endDate: string
      reason: string
      description?: string
    }) => {
      return await http.post('/Leave/apply', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Leave'] })
      queryClient.invalidateQueries({ queryKey: ['LeaveBalance'] })
      toast.success('Leave request submitted successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to submit leave request'
      )
    },
  })

  const onSubmit = (values: LeaveForm) => {
    if (!values.startDate || !values.endDate) return

    const days = differenceInDays(values.endDate, values.startDate) + 1

    // Check balance before submitting
    const availableDays = selectedBalance?.availableDays || selectedBalance?.AvailableDays || 0
    if (selectedBalance && availableDays < days) {
      toast.error(
        `Insufficient leave balance. Available: ${availableDays} days, Requested: ${days} days`
      )
      return
    }

    mutation.mutate({
      leaveBalanceId: parseInt(values.leaveBalanceId, 10),
      startDate: format(values.startDate, 'yyyy-MM-dd'),
      endDate: format(values.endDate, 'yyyy-MM-dd'),
      reason: values.reason,
      description: values.description,
    })
  }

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
          <DialogTitle className='flex items-center gap-2'>
            <CalendarPlus /> Apply for Leave
          </DialogTitle>
          <DialogDescription>
            Submit a new leave request. All fields marked with * are required.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='apply-leave-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='leaveBalanceId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leave Balance *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select leave balance' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {userLeaveBalances.length === 0 ? (
                        <SelectItem value="no-balance" disabled>
                          No leave balances available
                        </SelectItem>
                      ) : (
                        userLeaveBalances.map((balance: any) => {
                          const availableDays = balance.availableDays || balance.AvailableDays || 0
                          const balanceName = balance.leaveBalanceName || balance.LeaveBalanceName || 'Unknown'
                          const balanceId = balance.leaveBalanceId || balance.LeaveBalanceId || balance.id
                          return (
                            <SelectItem
                              key={balanceId}
                              value={balanceId.toString()}
                              disabled={availableDays <= 0}
                            >
                              {balanceName} {availableDays > 0 && `(${availableDays} days available)`}
                            </SelectItem>
                          )
                        })
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  {selectedBalance && (
                    <p className='text-sm text-muted-foreground'>
                      Available balance: <strong>{selectedBalance.availableDays}</strong> days
                    </p>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='startDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date *</FormLabel>
                  <FormControl>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant='outline'
                          data-empty={!field.value}
                          className='data-[empty=true]:text-muted-foreground w-full justify-start text-start font-normal'
                        >
                          {field.value ? (
                            format(field.value, 'MMM d, yyyy')
                          ) : (
                            <span>Select start date</span>
                          )}
                          <CalendarIcon className='ms-auto h-4 w-4 opacity-50' />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className='w-auto p-0'>
                        <Calendar
                          mode='single'
                          captionLayout='dropdown'
                          selected={field.value}
                          onSelect={field.onChange}
                        />
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='endDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date *</FormLabel>
                  <FormControl>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant='outline'
                          data-empty={!field.value}
                          className='data-[empty=true]:text-muted-foreground w-full justify-start text-start font-normal'
                        >
                          {field.value ? (
                            format(field.value, 'MMM d, yyyy')
                          ) : (
                            <span>Select end date</span>
                          )}
                          <CalendarIcon className='ms-auto h-4 w-4 opacity-50' />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className='w-auto p-0'>
                        <Calendar
                          mode='single'
                          captionLayout='dropdown'
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => {
                            return startDate ? date < startDate : false
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {startDate && endDate && (
              <div className='text-sm space-y-1'>
                <div className='text-muted-foreground'>
                  Total days: <strong>{differenceInDays(endDate, startDate) + 1}</strong>
                </div>
                {selectedBalance && (
                  <div
                    className={
                      selectedBalance.availableDays >= differenceInDays(endDate, startDate) + 1
                        ? 'text-green-600'
                        : 'text-red-600'
                    }
                  >
                    {selectedBalance.availableDays >= differenceInDays(endDate, startDate) + 1
                      ? '✓ Sufficient balance available'
                      : '✗ Insufficient balance'}
                  </div>
                )}
              </div>
            )}
            <FormField
              control={form.control}
              name='reason'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Enter reason for leave'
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
                  <div className='flex items-center justify-between'>
                    <FormLabel>Description (optional)</FormLabel>
                    <AutoDescriptionButton
                      formType='leave'
                      formData={{
                        reason: form.watch('reason'),
                        startDate: startDate ? format(startDate, 'yyyy-MM-dd') : undefined,
                        endDate: endDate ? format(endDate, 'yyyy-MM-dd') : undefined,
                        numberOfDays: startDate && endDate ? differenceInDays(endDate, startDate) + 1 : undefined,
                      }}
                      onDescriptionGenerated={field.onChange}
                    />
                  </div>
                  <FormControl>
                    <Textarea
                      className='resize-none'
                      placeholder='Add additional details (optional)'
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
            <Button variant='outline' disabled={mutation.isPending}>
              Cancel
            </Button>
          </DialogClose>
          <Button type='submit' form='apply-leave-form' disabled={mutation.isPending}>
            {mutation.isPending ? 'Submitting...' : 'Submit'} Leave Request <Send />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

