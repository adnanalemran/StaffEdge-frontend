import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { WorkRecord, WorkLocation } from '../types'
import { format } from 'date-fns'

const workRecordSchema = z.object({
  task: z.string().min(1, 'Task is required'),
  workingHours: z.coerce.number().min(0.5, 'Minimum 0.5 hours').max(24, 'Maximum 24 hours'),
  workLocation: z.enum(['office', 'remote']),
})

interface WorkRecordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: WorkRecord) => void
  record?: WorkRecord
  employeeId: string
  employeeName?: string
  date: string
}

export function WorkRecordDialog({
  open,
  onOpenChange,
  onSubmit,
  record,
  employeeId,
  employeeName,
  date,
}: WorkRecordDialogProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm({
    resolver: zodResolver(workRecordSchema) as any,
    defaultValues: {
      task: record?.task || '',
      workingHours: record?.workingHours || 8,
      workLocation: record?.workLocation || 'office',
    },
  })

  const workLocation = watch('workLocation')

  useEffect(() => {
    if (record) {
      setValue('task', record.task)
      setValue('workingHours', record.workingHours)
      setValue('workLocation', record.workLocation)
    } else {
      reset({
        task: '',
        workingHours: 8,
        workLocation: 'office',
      })
    }
  }, [record, setValue, reset])

  const onFormSubmit = (data: any) => {
    const workRecord: WorkRecord = {
      id: record?.id,
      employeeId: record?.employeeId || employeeId,
      date,
      task: data.task,
      workingHours: typeof data.workingHours === 'number' ? data.workingHours : parseFloat(data.workingHours) || 8,
      workLocation: data.workLocation,
    }
    onSubmit(workRecord)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>
            {record ? 'Edit' : 'Add'} Work Record
          </DialogTitle>
          <DialogDescription>
            {employeeName && (
              <span className='block mb-1'>
                Employee: <strong>{employeeName}</strong>
              </span>
            )}
            Date: <strong>{format(new Date(date), 'MMM dd, yyyy')}</strong>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)} className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='task'>Task *</Label>
            <Textarea
              id='task'
              placeholder='Enter task description...'
              {...register('task')}
              className={errors.task ? 'border-destructive' : ''}
            />
            {errors.task && (
              <p className='text-sm text-destructive'>{errors.task.message}</p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='workingHours'>Working Hours *</Label>
            <Input
              id='workingHours'
              type='number'
              step='0.5'
              min='0.5'
              max='24'
              placeholder='8'
              {...register('workingHours', {
                valueAsNumber: true,
              })}
              className={errors.workingHours ? 'border-destructive' : ''}
            />
            {errors.workingHours && (
              <p className='text-sm text-destructive'>
                {errors.workingHours.message}
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='workLocation'>Work Location *</Label>
            <Select
              value={workLocation}
              onValueChange={(value: WorkLocation) =>
                setValue('workLocation', value)
              }
            >
              <SelectTrigger id='workLocation'>
                <SelectValue placeholder='Select location' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='office'>Office</SelectItem>
                <SelectItem value='remote'>Remote</SelectItem>
              </SelectContent>
            </Select>
            {errors.workLocation && (
              <p className='text-sm text-destructive'>
                {errors.workLocation.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type='submit'>{record ? 'Update' : 'Add'} Record</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

