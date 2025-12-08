import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { AlertTriangle, Mail, Phone, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth-store'
import { USER_ROLES } from '@/components/layout/data/sidebar-data'

// Contact information - can be configured
const CONTACT_EMAIL = 'support@staffedge.com'
const CONTACT_PHONE = '+1 (555) 123-4567'

export function UnknownRoleModal() {
  const navigate = useNavigate()
  const { auth } = useAuthStore()
  const [countdown, setCountdown] = useState(5)
  const [isOpen, setIsOpen] = useState(true)

  const handleLogout = useCallback(() => {
    auth.reset()
    navigate({ to: '/sign-in', replace: true })
  }, [auth, navigate])

  useEffect(() => {
    if (!isOpen) return

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          handleLogout()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isOpen, handleLogout])

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className='sm:max-w-md' onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className='flex items-center gap-2'>
            <AlertTriangle className='h-5 w-5 text-orange-500' />
            <DialogTitle>Account Verification Required</DialogTitle>
          </div>
          <DialogDescription>
            Your account status is unknown. Please contact support to verify your account.
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-4 py-4'>
          <div className='space-y-3'>
            <p className='text-sm text-muted-foreground'>
              Please contact our support team using the following information:
            </p>
            <div className='space-y-2 rounded-lg border p-4'>
              <div className='flex items-center gap-3'>
                <Mail className='h-4 w-4 text-muted-foreground' />
                <div>
                  <p className='text-xs text-muted-foreground'>Email</p>
                  <p className='text-sm font-medium'>{CONTACT_EMAIL}</p>
                </div>
              </div>
              <div className='flex items-center gap-3'>
                <Phone className='h-4 w-4 text-muted-foreground' />
                <div>
                  <p className='text-xs text-muted-foreground'>Phone</p>
                  <p className='text-sm font-medium'>{CONTACT_PHONE}</p>
                </div>
              </div>
            </div>
          </div>
          <div className='rounded-lg bg-orange-50 p-3 dark:bg-orange-950/20'>
            <p className='text-sm text-orange-800 dark:text-orange-200'>
              You will be automatically logged out in <span className='font-bold'>{countdown}</span> second{countdown !== 1 ? 's' : ''}.
            </p>
          </div>
        </div>
        <div className='flex justify-end gap-2'>
          <Button onClick={handleLogout} variant='outline'>
            Logout Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function UnauthorizedRoleModal() {
  const navigate = useNavigate()
  const { auth } = useAuthStore()
  const [isOpen, setIsOpen] = useState(true)

  const handleLogout = useCallback(() => {
    auth.reset()
    navigate({ to: '/sign-in', replace: true })
  }, [auth, navigate])

  useEffect(() => {
    // Auto logout immediately after a brief delay to show the message
    const timer = setTimeout(() => {
      handleLogout()
    }, 2000)

    return () => clearTimeout(timer)
  }, [handleLogout])

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className='sm:max-w-md' onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className='flex items-center gap-2'>
            <X className='h-5 w-5 text-red-500' />
            <DialogTitle>Unauthorized Access</DialogTitle>
          </div>
          <DialogDescription>
            You do not have authorization to access this system.
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-4 py-4'>
          <div className='rounded-lg bg-red-50 p-4 dark:bg-red-950/20'>
            <p className='text-sm font-medium text-red-800 dark:text-red-200'>
              You have an Unauthorized user account. Access to this system is restricted.
            </p>
          </div>
          <p className='text-sm text-muted-foreground'>
            You will be logged out automatically.
          </p>
        </div>
        <div className='flex justify-end gap-2'>
          <Button onClick={handleLogout} variant='destructive'>
            Logout
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function RoleRestrictionHandler() {
  const { user } = useAuthStore((state) => state.auth)
  const userRole = user?.userRole

  if (userRole === USER_ROLES.UNKNOWN) {
    return <UnknownRoleModal />
  }

  if (userRole === USER_ROLES.UNAUTHORIZED) {
    return <UnauthorizedRoleModal />
  }

  return null
}

