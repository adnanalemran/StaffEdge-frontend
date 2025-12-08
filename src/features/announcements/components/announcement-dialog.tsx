'use client'

import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { type Announcement } from '../types'

const formSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  content: z.string().min(1, 'Content is required.'),
  priority: z.enum(['low', 'medium', 'high']),
  targetAudience: z.enum(['all', 'admin', 'employee']).default('all'),
  isActive: z.boolean().default(true),
})

type AnnouncementForm = z.infer<typeof formSchema>

type AnnouncementDialogProps = {
  announcement?: Announcement
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AnnouncementDialog({
  announcement,
  open,
  onOpenChange,
}: AnnouncementDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = !!announcement
  const announcementId = announcement?.id

  const form = useForm<AnnouncementForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      content: '',
      priority: 'medium',
      targetAudience: 'all',
      isActive: true,
    },
  })

  useEffect(() => {
    if (isEdit && announcement) {
      form.reset({
        title: announcement.title || '',
        content: announcement.content || '',
        priority: announcement.priority || 'medium',
        targetAudience: announcement.targetAudience || 'all',
        isActive: announcement.isActive ?? true,
      })
    } else {
      form.reset({
        title: '',
        content: '',
        priority: 'medium',
        targetAudience: 'all',
        isActive: true,
      })
    }
  }, [announcement, isEdit, open, form])

  const createMutation = useMutation({
    mutationFn: async (data: AnnouncementForm) => {
      return await http.post('/Announcement', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
      toast.success('Announcement created successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to create announcement'
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: AnnouncementForm) => {
      if (!announcementId) throw new Error('Announcement ID is required')
      return await http.put(`/Announcement/${announcementId}`, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
      queryClient.invalidateQueries({ queryKey: ['announcement', announcementId] })
      toast.success('Announcement updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update announcement'
      )
    },
  })

  const onSubmit = (values: AnnouncementForm) => {
    if (isEdit) {
      updateMutation.mutate(values)
    } else {
      createMutation.mutate(values)
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        if (!isLoading) {
          form.reset()
          onOpenChange(state)
        }
      }}
    >
      <DialogContent className='sm:max-w-2xl'>
        <DialogHeader className='text-start'>
          <DialogTitle>
            {isEdit ? 'Edit Announcement' : 'Create Announcement'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the announcement information here.'
              : 'Create a new announcement to share with your team.'}
          </DialogDescription>
        </DialogHeader>
        <div className='max-h-[26.25rem] w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3'>
          <Form {...form}>
            <form
              id='announcement-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 px-0.5'
            >
              <FormField
                control={form.control}
                name='title'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Announcement title'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='content'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Announcement content...'
                        className='resize-none min-h-[120px]'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className='grid grid-cols-2 gap-4'>
                <FormField
                  control={form.control}
                  name='priority'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='low'>Low</SelectItem>
                          <SelectItem value='medium'>Medium</SelectItem>
                          <SelectItem value='high'>High</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='targetAudience'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Audience</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='all'>All Users</SelectItem>
                          <SelectItem value='admin'>Admins Only</SelectItem>
                          <SelectItem value='employee'>Employees Only</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name='isActive'
                render={({ field }) => (
                  <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                    <div className='space-y-0.5'>
                      <FormLabel className='text-base'>Active Status</FormLabel>
                      <div className='text-sm text-muted-foreground'>
                        Show or hide this announcement
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button
            type='submit'
            form='announcement-form'
            disabled={isLoading}
          >
            {isLoading
              ? isEdit
                ? 'Updating...'
                : 'Creating...'
              : isEdit
                ? 'Update Announcement'
                : 'Create Announcement'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

