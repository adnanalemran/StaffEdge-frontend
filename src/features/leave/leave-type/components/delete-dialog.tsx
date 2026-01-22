import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { AlertTriangle } from 'lucide-react'

type DeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leaveBalanceId: number | null
  leaveBalanceName?: string
}

export function DeleteDialog({
  open,
  onOpenChange,
  leaveBalanceId,
  leaveBalanceName,
}: DeleteDialogProps) {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await http.delete(`/LeaveBalance/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['LeaveBalance'] })
      toast.success('Leave balance deleted successfully')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to delete leave balance'
      )
    },
  })

  const handleDelete = () => {
    if (leaveBalanceId) {
      deleteMutation.mutate(leaveBalanceId)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-destructive'>
            <AlertTriangle className='h-5 w-5' />
            Delete Leave Balance
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{' '}
            <strong>{leaveBalanceName || 'this leave balance'}</strong>? This action
            cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant='destructive'
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

