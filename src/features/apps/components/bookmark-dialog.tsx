import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { BookmarkPlus, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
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
import { useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { Bookmark } from '../types'
import { useEffect } from 'react'
import { AutoDescriptionButton } from '@/components/auto-description-button'

const bookmarkFormSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  url: z.string().url('Please enter a valid URL.'),
  description: z.string().optional(),
  icon: z.string().optional(),
  category: z.string().optional(),
})

type BookmarkForm = z.infer<typeof bookmarkFormSchema>

type BookmarkDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  bookmark?: Bookmark | null
}

export function BookmarkDialog({
  open,
  onOpenChange,
  bookmark,
}: BookmarkDialogProps) {
  const queryClient = useQueryClient()
  const { user } = useAuthStore((state) => state.auth)
  const isEdit = !!bookmark

  const form = useForm<BookmarkForm>({
    resolver: zodResolver(bookmarkFormSchema),
    defaultValues: {
      title: '',
      url: '',
      description: '',
      icon: '',
      category: '',
    },
  })

  useEffect(() => {
    if (bookmark) {
      form.reset({
        title: bookmark.title,
        url: bookmark.url,
        description: bookmark.description || '',
        icon: bookmark.icon || '',
        category: bookmark.category || '',
      })
    } else {
      form.reset({
        title: '',
        url: '',
        description: '',
        icon: '',
        category: '',
      })
    }
  }, [bookmark, form])

  const createMutation = useMutation({
    mutationFn: async (data: BookmarkForm) => {
      if (!user?.id) throw new Error('User not found')
      const payload = {
        ...data,
        userId: user.id,
      }
      return await http.post('/Bookmark', payload)
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: ['Bookmark', user.id] })
      }
      toast.success('Bookmark added successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to add bookmark'
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: BookmarkForm) => {
      if (!bookmark?.id) throw new Error('Bookmark ID is required')
      if (!user?.id) throw new Error('User not found')
      const payload = {
        ...bookmark,
        ...data,
        userId: user.id,
      }
      return await http.put(`/Bookmark/${bookmark.id}`, payload)
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: ['Bookmark', user.id] })
      }
      toast.success('Bookmark updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update bookmark'
      )
    },
  })

  const onSubmit = (values: BookmarkForm) => {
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
        if (!state) {
          form.reset()
        }
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='text-start'>
          <DialogTitle className='flex items-center gap-2'>
            <BookmarkPlus /> {isEdit ? 'Edit' : 'Add'} Bookmark
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update your bookmark information.'
              : 'Add a new bookmark to your collection.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='bookmark-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., Google, GitHub' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='url'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL *</FormLabel>
                  <FormControl>
                    <Input
                      type='url'
                      placeholder='https://example.com'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <div className='flex items-center justify-between'>
                    <FormLabel>Description (optional)</FormLabel>
                    <AutoDescriptionButton
                      formType='bookmark'
                      formData={{
                        title: form.watch('title'),
                        url: form.watch('url'),
                        category: form.watch('category'),
                      }}
                      onDescriptionGenerated={field.onChange}
                    />
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder='Add a description'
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
                name='category'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='e.g., Work, Personal'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='icon'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icon URL (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type='url'
                        placeholder='Icon URL'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </form>
        </Form>
        <DialogFooter className='gap-y-2'>
          <DialogClose asChild>
            <Button variant='outline' disabled={isLoading}>
              Cancel
            </Button>
          </DialogClose>
          <Button type='submit' form='bookmark-form' disabled={isLoading}>
            {isLoading
              ? isEdit
                ? 'Updating...'
                : 'Adding...'
              : isEdit
                ? 'Update'
                : 'Add'}{' '}
            Bookmark <Send />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

