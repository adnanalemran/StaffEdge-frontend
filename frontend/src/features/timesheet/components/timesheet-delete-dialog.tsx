import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Trash2, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import http from '@/hooks/http'
import { Timesheet } from '../types'

interface TimesheetDeleteDialogProps {
  timesheet: Timesheet | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function TimesheetDeleteDialog({ 
  timesheet, 
  isOpen, 
  onClose, 
  onSuccess 
}: TimesheetDeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!timesheet) return

    try {
      setIsDeleting(true)
      await http.delete(`/api/timesheet/delete/${timesheet.id}`)
      toast.success('Timesheet deleted successfully')
      onSuccess()
      onClose()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to delete timesheet')
    } finally {
      setIsDeleting(false)
    }
  }

  if (!timesheet) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Delete Timesheet
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this timesheet entry? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="font-medium">Date:</span>
              <span>{new Date(timesheet.date).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Hours:</span>
              <span>{timesheet.workingHours}h</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Task:</span>
              <span className="max-w-[200px] truncate" title={timesheet.task}>
                {timesheet.task}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleDelete} 
            disabled={isDeleting}
            className="flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 