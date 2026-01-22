'use client'

import { useState } from 'react'
import { AlertTriangle, Building2 } from 'lucide-react'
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

type DepartmentInfo = {
  id: number
  name: string
}

export function UsersDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: UserDeleteDialogProps) {
  const queryClient = useQueryClient()
  const [value, setValue] = useState('')
  const [departmentsError, setDepartmentsError] = useState<DepartmentInfo[] | null>(null)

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
      setDepartmentsError(null)
      onOpenChange(false)
    },
    onError: (error: any) => {
      // Check if error contains department information
      const errorData = error.response?.data
      if (errorData?.departments && Array.isArray(errorData.departments)) {
        setDepartmentsError(errorData.departments)
        // Don't show toast, let the UI handle it
      } else {
        toast.error(
          errorData?.message || error.message || 'Failed to delete user'
        )
      }
    },
  })

  const handleDelete = () => {
    // Confirm with user's name or email
    const confirmValue = (currentRow as any).name || (currentRow as any).email || ''
    if (value.trim() !== confirmValue) {
      toast.error(`Please type "${confirmValue}" to confirm deletion.`)
      return
    }

    // Reset department error when attempting deletion
    setDepartmentsError(null)
    deleteMutation.mutate(currentRow.id)
  }

  const handleDialogClose = (open: boolean) => {
    if (!open) {
      // Reset state when dialog closes
      setValue('')
      setDepartmentsError(null)
    }
    onOpenChange(open)
  }

  const isDisabled = value.trim() !== userIdentifier || deleteMutation.isPending

  // Show department manager error if present
  if (departmentsError && departmentsError.length > 0) {
    return (
      <ConfirmDialog
        open={open}
        onOpenChange={handleDialogClose}
        handleConfirm={() => handleDialogClose(false)}
        disabled={false}
        title={
          <span className='text-destructive'>
            <Building2
              className='stroke-destructive me-1 inline-block'
              size={18}
            />{' '}
            Cannot Delete User
          </span>
        }
        desc={
          <div className='space-y-4'>
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertTitle>User is a Department Manager</AlertTitle>
              <AlertDescription className='mt-2'>
                <p className='mb-3'>
                  Cannot delete <span className='font-bold'>{userIdentifier}</span> because they are currently managing the following department(s):
                </p>
                <ul className='list-disc list-inside space-y-1 mb-3'>
                  {departmentsError.map((dept) => (
                    <li key={dept.id} className='font-medium'>
                      {dept.name}
                    </li>
                  ))}
                </ul>
                <p className='text-sm'>
                  Please reassign the manager for these department(s) before deleting this user. You can do this by editing the department(s) and selecting a new manager.
                </p>
              </AlertDescription>
            </Alert>
          </div>
        }
        confirmText='Close'
        destructive={false}
      />
    )
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleDialogClose}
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
