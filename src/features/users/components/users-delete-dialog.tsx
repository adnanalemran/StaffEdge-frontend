'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type User } from '../data/schema'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'

type UserDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: User
}

export function UsersDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: UserDeleteDialogProps) {
  const queryClient = useQueryClient()
  const [value, setValue] = useState('')

  // Get user identifier for confirmation (name or email)
  const userIdentifier = (currentRow as any).name || (currentRow as any).email || 'this user'
  const userRole = (currentRow as any).userRoleName || (currentRow as any).role || 'user'

  const deleteMutation = useMutation({
    mutationFn: async (userId: string | number) => {
      return await http.delete(`/Users/${userId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User deleted successfully')
      setValue('')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to delete user'
      )
    },
  })

  const handleDelete = () => {
    // Confirm with user's name or email
    const confirmValue = (currentRow as any).name || (currentRow as any).email || ''
    if (value.trim() !== confirmValue) {
      toast.error(`Please type "${confirmValue}" to confirm deletion.`)
      return
    }

    deleteMutation.mutate(currentRow.id)
  }

  const isDisabled = value.trim() !== userIdentifier || deleteMutation.isPending

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={handleDelete}
      disabled={isDisabled}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='stroke-destructive me-1 inline-block'
            size={18}
          />{' '}
          Delete User
        </span>
      }
      desc={
        <div className='space-y-4'>
          <p className='mb-2'>
            Are you sure you want to delete{' '}
            <span className='font-bold'>{userIdentifier}</span>?
            <br />
            This action will permanently remove the user
            {userRole && userRole !== 'user' && (
              <>
                {' '}
                with the role of{' '}
                <span className='font-bold'>{userRole.toUpperCase()}</span>
              </>
            )}{' '}
            from the system. This cannot be undone.
          </p>

          <Label className='my-2'>
            Type <span className='font-bold'>{userIdentifier}</span> to confirm:
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`Enter "${userIdentifier}" to confirm deletion.`}
              disabled={deleteMutation.isPending}
            />
          </Label>

          <Alert variant='destructive'>
            <AlertTitle>Warning!</AlertTitle>
            <AlertDescription>
              Please be careful, this operation can not be rolled back.
            </AlertDescription>
          </Alert>
        </div>
      }
      confirmText={deleteMutation.isPending ? 'Deleting...' : 'Delete'}
      destructive
    />
  )
}
