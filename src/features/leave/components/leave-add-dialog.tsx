import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarPlus, Send, Calendar as CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { showSubmittedData } from '@/lib/show-submitted-data'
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
import { SelectDropdown } from '@/components/select-dropdown'

const leaveTypes = [
  { label: 'Annual Leave', value: 'annual' },
  { label: 'Sick Leave', value: 'sick' },
  { label: 'Personal Leave', value: 'personal' },
  { label: 'Emergency Leave', value: 'emergency' },
  { label: 'Maternity Leave', value: 'maternity' },
  { label: 'Paternity Leave', value: 'paternity' },
  { label: 'Unpaid Leave', value: 'unpaid' },
]

const formSchema = z.object({
  leaveType: z.string().min(1, 'Leave type is required.'),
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

type LeaveAddDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LeaveAddDialog({
  open,
  onOpenChange,
}: LeaveAddDialogProps) {
  const form = useForm<LeaveForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      leaveType: '',
      startDate: undefined,
      endDate: undefined,
      reason: '',
      description: '',
    },
  })

  const onSubmit = (values: LeaveForm) => {
    form.reset()
    showSubmittedData(values)
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='text-start'>
          <DialogTitle className='flex items-center gap-2'>
            <CalendarPlus /> Add Leave
          </DialogTitle>
          <DialogDescription>
            Request a new leave. All fields marked with * are required.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='leave-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='leaveType'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leave Type *</FormLabel>
                  <SelectDropdown
                    defaultValue={field.value}
                    onValueChange={field.onChange}
                    placeholder='Select leave type'
                    items={leaveTypes}
                  />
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
                            const startDate = form.watch('startDate')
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
            <Button variant='outline'>Cancel</Button>
          </DialogClose>
          <Button type='submit' form='leave-form'>
            Add Leave <Send />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

