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
import { CheckCircle2 } from 'lucide-react'

type ApproveDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leaveId: number | null
}

export function ApproveDialog({
  open,
  onOpenChange,
  leaveId,
}: ApproveDialogProps) {
  const queryClient = useQueryClient()

  const approveMutation = useMutation({
    mutationFn: async (id: number) => {
      return await http.post(`/Leave/${id}/approve`, {})
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Leave'] })
      toast.success('Leave request approved successfully')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to approve leave request'
      )
    },
  })

  const handleApprove = () => {
    if (leaveId) {
      approveMutation.mutate(leaveId)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-green-600'>
            <CheckCircle2 className='h-5 w-5' />
            Approve Leave Request
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to approve this leave request? This action
            will notify the employee.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={approveMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleApprove}
            disabled={approveMutation.isPending}
            className='bg-green-600 hover:bg-green-700'
          >
            {approveMutation.isPending ? 'Approving...' : 'Approve'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

