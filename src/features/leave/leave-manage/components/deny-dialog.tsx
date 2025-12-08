import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
import { Textarea } from '@/components/ui/textarea'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { XCircle } from 'lucide-react'
import { useEffect } from 'react'

const formSchema = z.object({
  denialReason: z.string().min(1, 'Denial reason is required.'),
})

type DenyForm = z.infer<typeof formSchema>

type DenyDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leaveId: number | null
}

export function DenyDialog({
  open,
  onOpenChange,
  leaveId,
}: DenyDialogProps) {
  const queryClient = useQueryClient()

  const form = useForm<DenyForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      denialReason: '',
    },
  })

  useEffect(() => {
    if (!open) {
      form.reset()
    }
  }, [open, form])

  const denyMutation = useMutation({
    mutationFn: async (data: { id: number; denialReason: string }) => {
      return await http.put(`/Leave/${data.id}/deny`, {
        denialReason: data.denialReason,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Leave'] })
      toast.success('Leave request denied successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to deny leave request'
      )
    },
  })

  const onSubmit = (values: DenyForm) => {
    if (leaveId) {
      denyMutation.mutate({
        id: leaveId,
        denialReason: values.denialReason,
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-red-600'>
            <XCircle className='h-5 w-5' />
            Deny Leave Request
          </DialogTitle>
          <DialogDescription>
            Please provide a reason for denying this leave request. The employee
            will be notified with this reason.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='deny-leave-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='denialReason'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Denial *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Enter the reason for denying this leave request...'
                      {...field}
                      rows={4}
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
            <Button variant='outline' disabled={denyMutation.isPending}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type='submit'
            form='deny-leave-form'
            disabled={denyMutation.isPending}
            variant='destructive'
          >
            {denyMutation.isPending ? 'Denying...' : 'Deny'} Leave Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

