import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { LeaveRequest } from './columns'

type ViewDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leave: LeaveRequest | null
}

export function ViewDialog({
  open,
  onOpenChange,
  leave,
}: ViewDialogProps) {
  if (!leave) return null

  const statusConfig = {
    Pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' },
    Approved: { label: 'Approved', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
    Rejected: { label: 'Rejected', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' },
  }
  const config = statusConfig[leave.status] || statusConfig.Pending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Leave Request Details</DialogTitle>
          <DialogDescription>
            View complete information about this leave request.
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Employee</p>
              <p className='text-sm font-semibold'>{leave.employeeName}</p>
            </div>
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Leave Balance</p>
              <p className='text-sm font-semibold'>{leave.leaveBalanceName}</p>
            </div>
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Start Date</p>
              <p className='text-sm font-semibold'>
                {format(new Date(leave.startDate), 'MMM dd, yyyy')}
              </p>
            </div>
            <div>
              <p className='text-sm font-medium text-muted-foreground'>End Date</p>
              <p className='text-sm font-semibold'>
                {format(new Date(leave.endDate), 'MMM dd, yyyy')}
              </p>
            </div>
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Total Days</p>
              <p className='text-sm font-semibold'>{leave.days} days</p>
            </div>
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Status</p>
              <Badge className={cn('font-medium', config.className)}>
                {config.label}
              </Badge>
            </div>
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Applied Date</p>
              <p className='text-sm font-semibold'>
                {format(new Date(leave.appliedDate), 'MMM dd, yyyy')}
              </p>
            </div>
          </div>
          <div>
            <p className='text-sm font-medium text-muted-foreground'>Reason</p>
            <p className='text-sm'>{leave.reason}</p>
          </div>
          {leave.description && (
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Description</p>
              <p className='text-sm'>{leave.description}</p>
            </div>
          )}
          {leave.denialReason && (
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Denial Reason</p>
              <p className='text-sm text-red-600 dark:text-red-400'>{leave.denialReason}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

