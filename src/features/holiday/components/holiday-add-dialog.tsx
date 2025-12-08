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
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

const formSchema = z.object({
  name: z.string().min(1, 'Holiday name is required.'),
  date: z
    .union([z.date(), z.undefined()])
    .refine((date) => date !== undefined, {
      message: 'Date is required.',
    }),
  description: z.string().optional(),
})

type HolidayForm = z.infer<typeof formSchema>

type HolidayAddDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function HolidayAddDialog({
  open,
  onOpenChange,
}: HolidayAddDialogProps) {
  const form = useForm<HolidayForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', date: undefined, description: '' },
  })

  const onSubmit = (values: HolidayForm) => {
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
            <CalendarPlus /> Add Holiday
          </DialogTitle>
          <DialogDescription>
            Add a new holiday to the calendar. Name and date are required
            fields.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='holiday-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Holiday Name *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='eg: New Year'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date *</FormLabel>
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
                            <span>Select a date</span>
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
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Add a description (optional)'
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
          <Button type='submit' form='holiday-form'>
            Add Holiday <Send />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

