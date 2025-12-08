'use client'

import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { type Document } from '../types'
import { Upload, File } from 'lucide-react'

const formSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  description: z.string().optional(),
  employeeId: z.number().optional(),
  category: z.string().optional(),
  file: z.custom<File | undefined>((val) => val === undefined || val instanceof File).optional(),
})

type DocumentForm = z.infer<typeof formSchema>

type DocumentDialogProps = {
  document?: Document
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DocumentDialog({
  document,
  open,
  onOpenChange,
}: DocumentDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = !!document
  const documentId = document?.id
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch users for employee selection
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await http.get('/Users')
      return res?.data || []
    },
  })

  const form = useForm<DocumentForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      employeeId: undefined,
      category: '',
      file: undefined,
    },
  })

  useEffect(() => {
    if (isEdit && document) {
      form.reset({
        title: document.title || '',
        description: document.description || '',
        employeeId: document.employeeId || undefined,
        category: document.category || '',
        file: undefined,
      })
    } else {
      form.reset({
        title: '',
        description: '',
        employeeId: undefined,
        category: '',
        file: undefined,
      })
    }
  }, [document, isEdit, open, form])

  const createMutation = useMutation({
    mutationFn: async (data: DocumentForm & { file?: File }) => {
      const formData = new FormData()
      formData.append('title', data.title)
      if (data.description) formData.append('description', data.description)
      if (data.employeeId) formData.append('employeeId', data.employeeId.toString())
      if (data.category) formData.append('category', data.category)
      if (data.file) formData.append('file', data.file)
      return await http.post('/Document', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
      toast.success('Document uploaded successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to upload document'
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: DocumentForm & { file?: File }) => {
      if (!documentId) throw new Error('Document ID is required')
      const formData = new FormData()
      formData.append('title', data.title)
      if (data.description) formData.append('description', data.description)
      if (data.employeeId) formData.append('employeeId', data.employeeId.toString())
      if (data.category) formData.append('category', data.category)
      if (data.file) formData.append('file', data.file)
      return await http.put(`/Document/${documentId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
      queryClient.invalidateQueries({ queryKey: ['document', documentId] })
      toast.success('Document updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update document'
      )
    },
  })

  const onSubmit = (values: DocumentForm) => {
    if (isEdit) {
      updateMutation.mutate(values)
    } else {
      createMutation.mutate(values)
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending
  const selectedFile = form.watch('file')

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
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader className='text-start'>
          <DialogTitle>
            {isEdit ? 'Edit Document' : 'Upload Document'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the document information here.'
              : 'Upload a new document to the system.'}
          </DialogDescription>
        </DialogHeader>
        <div className='max-h-[26.25rem] w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3'>
          <Form {...form}>
            <form
              id='document-form'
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
                        placeholder='Document title'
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
                name='description'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Document description...'
                        className='resize-none'
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className='grid grid-cols-2 gap-4'>
                <FormField
                  control={form.control}
                  name='employeeId'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Employee</FormLabel>
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) =>
                          field.onChange(value ? parseInt(value, 10) : undefined)
                        }
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Select employee' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {users.map((user: any) => (
                            <SelectItem
                              key={user.id}
                              value={user.id.toString()}
                            >
                              {user.name || user.email}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='category'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Select category' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='contract'>Contract</SelectItem>
                          <SelectItem value='certificate'>Certificate</SelectItem>
                          <SelectItem value='id'>ID Document</SelectItem>
                          <SelectItem value='other'>Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {!isEdit && (
                <FormField
                  control={form.control}
                  name='file'
                  render={({ field: { value, onChange, ...field } }) => (
                    <FormItem>
                      <FormLabel>File *</FormLabel>
                      <FormControl>
                        <div className='space-y-2'>
                          <Input
                            type='file'
                            ref={(e) => {
                              fileInputRef.current = e
                              field.ref?.(e)
                            }}
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                onChange(file)
                              }
                            }}
                            className='hidden'
                            name={field.name}
                            onBlur={field.onBlur}
                          />
                          <Button
                            type='button'
                            variant='outline'
                            onClick={() => fileInputRef.current?.click()}
                            className='w-full'
                          >
                            <Upload className='h-4 w-4 mr-2' />
                            {selectedFile ? selectedFile.name : 'Choose File'}
                          </Button>
                          {selectedFile && (
                            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                              <File className='h-4 w-4' />
                              <span>
                                {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                              </span>
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button
            type='submit'
            form='document-form'
            disabled={isLoading}
          >
            {isLoading
              ? isEdit
                ? 'Updating...'
                : 'Uploading...'
              : isEdit
                ? 'Update Document'
                : 'Upload Document'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

