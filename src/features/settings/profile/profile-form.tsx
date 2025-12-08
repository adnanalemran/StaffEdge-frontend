import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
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
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Calendar as CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const profileFormSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Please enter a valid email address.'),
  genderId: z.number().nullable().optional(),
  bio: z.string().nullable().optional(),
  phoneNumber: z.string().nullable().optional(),
  alternatePhone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  nationality: z.string().nullable().optional(),
  nidOrPassport: z.string().nullable().optional(),
  userRole: z.number().optional(),
  maritalStatus: z.number().nullable().optional(),
  employmentType: z.string().nullable().optional(),
  supervisorId: z.number().nullable().optional(),
  emergencyContactName: z.string().nullable().optional(),
  emergencyContactPhone: z.string().nullable().optional(),
  emergencyRelation: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  jobTitle: z.string().nullable().optional(),
  department: z.string().nullable().optional(),
  officeLocation: z.string().nullable().optional(),
  hireDate: z.date().nullable().optional(),
  probationEndDate: z.date().nullable().optional(),
  salary: z.string().nullable().optional(),
  workShift: z.string().nullable().optional(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

export function ProfileForm() {
  const { user, setUser } = useAuthStore((state) => state.auth)
  const queryClient = useQueryClient()
  const userId = user?.id

  // Fetch genders
  const { data: genders = [] } = useQuery({
    queryKey: ['genders'],
    queryFn: async () => {
      const res = await http.get('/Genders')
      return res?.data || []
    },
  })

  // Fetch user data
  const { data: userData, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      if (!userId) return null
      const res = await http.get(`/Users/${userId}`)
      return res?.data
    },
    enabled: !!userId,
  })

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      email: '',
      genderId: null,
      bio: null,
      phoneNumber: null,
      alternatePhone: null,
      address: null,
      nationality: null,
      nidOrPassport: null,
      userRole: undefined,
      maritalStatus: null,
      employmentType: null,
      supervisorId: null,
      emergencyContactName: null,
      emergencyContactPhone: null,
      emergencyRelation: null,
      isActive: true,
      jobTitle: null,
      department: null,
      officeLocation: null,
      hireDate: null,
      probationEndDate: null,
      salary: null,
      workShift: null,
    },
  })

  // Update form when user data is loaded
  useEffect(() => {
    if (userData) {
      form.reset({
        name: userData.name || '',
        email: userData.email || '',
        genderId: userData.genderId,
        bio: userData.bio,
        phoneNumber: userData.phoneNumber,
        alternatePhone: userData.alternatePhone,
        address: userData.address,
        nationality: userData.nationality,
        nidOrPassport: userData.nidOrPassport,
        userRole: userData.userRole,
        maritalStatus: userData.maritalStatus,
        employmentType: userData.employmentType,
        supervisorId: userData.supervisorId,
        emergencyContactName: userData.emergencyContactName,
        emergencyContactPhone: userData.emergencyContactPhone,
        emergencyRelation: userData.emergencyRelation,
        isActive: userData.isActive ?? true,
        jobTitle: userData.jobTitle,
        department: userData.department,
        officeLocation: userData.officeLocation,
        hireDate: userData.hireDate ? new Date(userData.hireDate) : null,
        probationEndDate: userData.probationEndDate
          ? new Date(userData.probationEndDate)
          : null,
        salary: userData.salary,
        workShift: userData.workShift,
      })
    }
  }, [userData, form])

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      if (!userId) throw new Error('User ID is required')
      
      // Convert dates to ISO strings
      const payload = {
        ...data,
        hireDate: data.hireDate ? format(data.hireDate, 'yyyy-MM-dd') : null,
        probationEndDate: data.probationEndDate
          ? format(data.probationEndDate, 'yyyy-MM-dd')
          : null,
      }
      
      return await http.post(`/Users/${userId}`, payload)
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['user', userId] })
      if (response?.data) {
        setUser(response.data)
      }
      toast.success('Profile updated successfully')
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to update profile'
      )
    },
  })

  const onSubmit = (values: ProfileFormValues) => {
    updateMutation.mutate(values)
  }

  if (isLoading) {
    return <div className='text-center py-8'>Loading profile...</div>
  }

  if (!userId) {
    return <div className='text-center py-8'>User not found</div>
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
        {/* Basic Information */}
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold'>Basic Information</h3>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder='Full name' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input type='email' placeholder='email@example.com' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='genderId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select
                    value={field.value?.toString()}
                    onValueChange={(value) =>
                      field.onChange(value ? parseInt(value, 10) : null)
                    }
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select gender' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {genders.map((gender: any) => (
                        <SelectItem key={gender.id} value={gender.id.toString()}>
                          {gender.name}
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
              name='maritalStatus'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Marital Status</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Marital status ID'
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseInt(e.target.value, 10) : null
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name='bio'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bio</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Tell us about yourself'
                    className='resize-none'
                    {...field}
                    value={field.value || ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator />

        {/* Contact Information */}
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold'>Contact Information</h3>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <FormField
              control={form.control}
              name='phoneNumber'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder='Phone number' {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='alternatePhone'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alternate Phone</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Alternate phone number'
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='address'
              render={({ field }) => (
                <FormItem className='md:col-span-2'>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder='Address' {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='nationality'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nationality</FormLabel>
                  <FormControl>
                    <Input placeholder='Nationality' {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='nidOrPassport'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>NID or Passport</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='NID or Passport number'
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Separator />

        {/* Employment Information */}
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold'>Employment Information</h3>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <FormField
              control={form.control}
              name='jobTitle'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job Title</FormLabel>
                  <FormControl>
                    <Input placeholder='Job title' {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='department'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department</FormLabel>
                  <FormControl>
                    <Input placeholder='Department' {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='officeLocation'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Office Location</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Office location'
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='employmentType'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employment Type</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Employment type'
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='hireDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hire Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant='outline'
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className='w-auto p-0' align='start'>
                      <Calendar
                        mode='single'
                        selected={field.value || undefined}
                        onSelect={field.onChange}
                        disabled={(date) => date > new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='probationEndDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Probation End Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant='outline'
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className='w-auto p-0' align='start'>
                      <Calendar
                        mode='single'
                        selected={field.value || undefined}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='salary'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Salary</FormLabel>
                  <FormControl>
                    <Input placeholder='Salary' {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='workShift'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Work Shift</FormLabel>
                  <FormControl>
                    <Input placeholder='Work shift' {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='supervisorId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Supervisor ID</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Supervisor ID'
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseInt(e.target.value, 10) : null
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='userRole'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>User Role</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='User role ID'
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseInt(e.target.value, 10) : undefined
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Separator />

        {/* Emergency Contact */}
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold'>Emergency Contact</h3>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <FormField
              control={form.control}
              name='emergencyContactName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Emergency Contact Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Emergency contact name'
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='emergencyContactPhone'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Emergency Contact Phone</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Emergency contact phone'
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='emergencyRelation'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Emergency Contact Relation</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Relation to contact'
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Separator />

        {/* Status */}
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold'>Status</h3>
          <FormField
            control={form.control}
            name='isActive'
            render={({ field }) => (
              <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                <div className='space-y-0.5'>
                  <FormLabel className='text-base'>Active Status</FormLabel>
                  <FormDescription>
                    Enable or disable this user account
                  </FormDescription>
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
        </div>

        <Button type='submit' disabled={updateMutation.isPending}>
          {updateMutation.isPending ? 'Updating...' : 'Update Profile'}
        </Button>
      </form>
    </Form>
  )
}
