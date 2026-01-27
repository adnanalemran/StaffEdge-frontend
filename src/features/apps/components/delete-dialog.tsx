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
import { useAuthStore } from '@/stores/auth-store'
import { AlertTriangle } from 'lucide-react'

type DeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  bookmarkId: number | null
  bookmarkTitle?: string
}

export function DeleteDialog({
  open,
  onOpenChange,
  bookmarkId,
  bookmarkTitle,
}: DeleteDialogProps) {
  const queryClient = useQueryClient()
  const { user } = useAuthStore((state) => state.auth)

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await http.delete(`/Bookmark/${id}`)
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: ['Bookmark', user.id] })
      }
      toast.success('Bookmark deleted successfully')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to delete bookmark'
      )
    },
  })

  const handleDelete = () => {
    if (bookmarkId) {
      deleteMutation.mutate(bookmarkId)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-destructive'>
            <AlertTriangle className='h-5 w-5' />
            Delete Bookmark
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{' '}
            <strong>{bookmarkTitle || 'this bookmark'}</strong>? This action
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

