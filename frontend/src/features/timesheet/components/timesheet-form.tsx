import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import http from '@/hooks/http'

// Conditional validation schema
const timesheetSchema = z.object({
  date: z.date({
    required_error: "Please select a date",
  }),
  category: z.enum(['Present', 'Absent', 'Leave'], {
    required_error: "Please select a category",
  }),
  workingHours: z.number().min(0).max(24),
  task: z.string().min(1).max(500),
  comment: z.string().max(1000).optional(),
}).superRefine((data, ctx) => {
  // Custom validation logic
  if (data.category === 'Absent') {
    // For Absent, working hours should be 0
    if (data.workingHours !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Working hours should be 0 when absent",
        path: ["workingHours"]
      })
    }
    // For Absent, task is not required (will be set to "Absent")
  } else {
    // For Present/Leave, validate working hours and task
    if (data.workingHours < 0 || data.workingHours > 24) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Working hours must be between 0 and 24",
        path: ["workingHours"]
      })
    }
    if (!data.task || data.task.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Task is required",
        path: ["task"]
      })
    }
  }
})

// Map category strings to enum values
const categoryMap = {
  'Present': 2,
  'Absent': 1,
  'Leave': 3
} as const

type TimesheetFormValues = z.infer<typeof timesheetSchema>

interface Timesheet {
  id: number
  date: string
  workingHours: number
  task: string
  comment?: string
  category: number // Backend sends enum as number
  userId: number
  user?: {
    name: string
    email: string
  }
  createdDate: string
  updatedDate?: string
}

interface TimesheetFormProps {
  onClose: () => void
  editingTimesheet?: Timesheet | null
  onSuccess?: () => void
}

export function TimesheetForm({ onClose, editingTimesheet, onSuccess }: TimesheetFormProps) {
  
  // Convert backend enum number to frontend string for form
  const getCategoryString = (categoryNumber: number): 'Present' | 'Absent' | 'Leave' => {
    switch (categoryNumber) {
      case 1: return 'Absent'
      case 2: return 'Present'
      case 3: return 'Leave'
      default: return 'Present'
    }
  }

  const form = useForm<TimesheetFormValues>({
    resolver: zodResolver(timesheetSchema),
    defaultValues: {
      date: editingTimesheet ? new Date(editingTimesheet.date) : new Date(),
      workingHours: editingTimesheet?.workingHours || 8,
      task: editingTimesheet?.task || '',
      comment: editingTimesheet?.comment || '',
      category: editingTimesheet ? getCategoryString(editingTimesheet.category) : 'Present',
    },
  })

  // Watch the category to show/hide fields
  const selectedCategory = form.watch('category')

  const onSubmit = async (data: TimesheetFormValues) => {
    try {
      const timesheetData = {
        date: data.date.toISOString().split('T')[0], // Format as YYYY-MM-DD
        workingHours: data.category === 'Absent' ? 0 : data.workingHours,
        task: data.category === 'Absent' ? 'Absent' : data.task,
        comment: data.comment || '',
        category: categoryMap[data.category], // Convert string to enum value
      }

      let response
      if (editingTimesheet) {
        // Update existing timesheet
        response = await http.put(`/api/timesheet/update/${editingTimesheet.id}`, timesheetData)
        if (response.status === 200) {
          toast.success('Timesheet updated successfully!')
          onSuccess?.()
        } else {
          toast.error('Failed to update timesheet.')
        }
      } else {
        // Create new timesheet
        response = await http.post('/api/timesheet/create', timesheetData)
        if (response.status === 201) {
          toast.success('Timesheet added successfully!')
          form.reset()
          onClose()
        } else {
          toast.error('Failed to add timesheet.')
        }
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || `Error ${editingTimesheet ? 'updating' : 'adding'} timesheet`)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Present">Present</SelectItem>
                    <SelectItem value="Absent">Absent</SelectItem>
                    <SelectItem value="Leave">Leave</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {selectedCategory !== 'Absent' && (
          <FormField
            control={form.control}
            name="workingHours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Working Hours</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {selectedCategory !== 'Absent' && (
          <FormField
            control={form.control}
            name="task"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Task</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe the work done..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="comment"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Comment (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add any additional comments..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {editingTimesheet ? 'Update' : 'Add'} Timesheet
          </Button>
        </div>
      </form>
    </Form>
  )
} 