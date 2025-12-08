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
import { Switch } from '@/components/ui/switch'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { LeaveType } from './columns'
import { useEffect } from 'react'

const formSchema = z.object({
  name: z.string().min(1, 'Leave type name is required.'),
  description: z.string().optional(),
  isPaid: z.boolean().default(true),
  maxDays: z
    .union([z.number().positive().int(), z.null()])
    .optional()
    .nullable(),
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

  const form = useForm<LeaveTypeForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      isPaid: true,
      maxDays: null,
    },
  })

  useEffect(() => {
    if (leaveType) {
      form.reset({
        name: leaveType.name,
        description: leaveType.description || '',
        isPaid: leaveType.isPaid,
        maxDays: leaveType.maxDays,
      })
    } else {
      form.reset({
        name: '',
        description: '',
        isPaid: true,
        maxDays: null,
      })
    }
  }, [leaveType, form])

  const createMutation = useMutation({
    mutationFn: async (data: LeaveTypeForm) => {
      return await http.post('/LeaveType', data)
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
      return await http.put(`/LeaveType/${leaveType.id}`, data)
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
              name='isPaid'
              render={({ field }) => (
                <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                  <div className='space-y-0.5'>
                    <FormLabel className='text-base'>Paid Leave</FormLabel>
                    <div className='text-sm text-muted-foreground'>
                      Whether this leave type is paid or unpaid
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
            <FormField
              control={form.control}
              name='maxDays'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Days (optional)</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      min='1'
                      placeholder='Leave empty for unlimited'
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const value = e.target.value
                        field.onChange(value === '' ? null : parseInt(value, 10))
                      }}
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

