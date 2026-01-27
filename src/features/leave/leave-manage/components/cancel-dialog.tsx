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
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { XCircle } from 'lucide-react'

type CancelDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leaveId: number | null
}

export function CancelDialog({
  open,
  onOpenChange,
  leaveId,
}: CancelDialogProps) {
  const queryClient = useQueryClient()

  const cancelMutation = useMutation({
    mutationFn: async (id: number) => {
      return await http.post(`/Leave/${id}/cancel`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Leave'] })
      toast.success('Leave request cancelled successfully')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to cancel leave request'
      )
    },
  })

  const handleCancel = () => {
    if (leaveId) {
      cancelMutation.mutate(leaveId)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-orange-600'>
            <XCircle className='h-5 w-5' />
            Cancel Leave Request
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to cancel this leave request? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className='gap-y-2'>
          <DialogClose asChild>
            <Button variant='outline' disabled={cancelMutation.isPending}>
              No, Keep It
            </Button>
          </DialogClose>
          <Button
            onClick={handleCancel}
            disabled={cancelMutation.isPending}
            variant='destructive'
          >
            {cancelMutation.isPending ? 'Cancelling...' : 'Yes, Cancel Request'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
