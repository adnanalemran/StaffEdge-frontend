import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { PasswordInput } from '@/components/password-input'
import { useMutation } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { Lock } from 'lucide-react'

const securityFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .refine((password) => /[a-z]/.test(password), {
        message: 'Password must contain at least one lowercase letter.',
      })
      .refine((password) => /[A-Z]/.test(password), {
        message: 'Password must contain at least one uppercase letter.',
      })
      .refine((password) => /\d/.test(password), {
        message: 'Password must contain at least one number.',
      }),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  })

type SecurityFormValues = z.infer<typeof securityFormSchema>

export function SecurityForm() {
  const { user } = useAuthStore((state) => state.auth)
  const userId = user?.id

  const form = useForm<SecurityFormValues>({
    resolver: zodResolver(securityFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const changePasswordMutation = useMutation({
    mutationFn: async (data: {
      currentPassword: string
      newPassword: string
    }) => {
      if (!userId) throw new Error('User ID is required')
      // Backend route is POST api/Auth/change-password for the authenticated user
      // It reads userId from the JWT, so no userId in the URL
      return await http.post('/Auth/change-password', data)
    },
    onSuccess: () => {
      toast.success('Password changed successfully')
      form.reset()
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          'Failed to change password. Please check your current password.'
      )
    },
  })

  const onSubmit = (values: SecurityFormValues) => {
    changePasswordMutation.mutate({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    })
  }

  if (!userId) {
    return <div className='text-center py-8'>User not found</div>
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
        <div className='space-y-4'>
          <div className='flex items-center gap-2 text-muted-foreground'>
            <Lock className='h-5 w-5' />
            <p className='text-sm'>
              Enter your current password and choose a new one to update your
              account security.
            </p>
          </div>

          <FormField
            control={form.control}
            name='currentPassword'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Password *</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder='Enter your current password'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Enter your current password to verify your identity.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='newPassword'
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Password *</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder='Enter your new password'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Password must be at least 8 characters and contain uppercase,
                  lowercase, and numbers.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='confirmPassword'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm New Password *</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder='Confirm your new password'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Re-enter your new password to confirm.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button
          type='submit'
          disabled={changePasswordMutation.isPending}
          className='w-full sm:w-auto'
        >
          {changePasswordMutation.isPending
            ? 'Changing Password...'
            : 'Change Password'}
        </Button>
      </form>
    </Form>
  )
}

