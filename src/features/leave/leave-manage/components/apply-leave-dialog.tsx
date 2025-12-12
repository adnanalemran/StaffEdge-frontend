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

const formSchema = z.object({
  userId: z.string().min(1, 'User is required.'),
  leaveTypeId: z.string().min(1, 'Leave type is required.'),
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

  const { data: leaveTypes = [] } = useQuery({
    queryKey: ['LeaveType'],
    queryFn: async () => {
      const res = await http.get('/LeaveType')
      return res?.data || []
    },
  })

  const { data: users = [] } = useQuery({
    queryKey: ['Users'],
    queryFn: async () => {
      const res = await http.get('/Users')
      return res?.data || []
    },
  })

  const form = useForm<LeaveForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {      userId: '',      leaveTypeId: '',
      startDate: undefined,
      endDate: undefined,
      reason: '',
      description: '',
    },
  })

  const startDate = form.watch('startDate')
  const endDate = form.watch('endDate')

  useEffect(() => {
    if (startDate && endDate) {
      // Calculate days for validation if needed
      differenceInDays(endDate, startDate) + 1
    }
  }, [startDate, endDate])

  const mutation = useMutation({
    mutationFn: async (data: {
      userId: number
      leaveTypeId: number
      startDate: string
      endDate: string
      days: number
      reason: string
      description?: string
    }) => {
      return await http.post('/Leave', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Leave'] })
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

    mutation.mutate({
      userId: parseInt(values.userId, 10),
      leaveTypeId: parseInt(values.leaveTypeId, 10),
      startDate: format(values.startDate, 'yyyy-MM-dd'),
      endDate: format(values.endDate, 'yyyy-MM-dd'),
      days,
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
              name='leaveTypeId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leave Type *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select leave type' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {leaveTypes.map((leaveType: any) => (
                        <SelectItem
                          key={leaveType.id}
                          value={leaveType.id.toString()}
                        >
                          {leaveType.name}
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
              <div className='text-sm text-muted-foreground'>
                Total days: {differenceInDays(endDate, startDate) + 1}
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
                  <FormLabel>Description (optional)</FormLabel>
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

