import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Mail, Phone, MapPin, Calendar, User, Briefcase, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2 } from 'lucide-react'
import http from '@/utils/BaseURL'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface UserViewPageProps {
  userId: number | string
}

export function UserViewPage({ userId }: UserViewPageProps) {
  const navigate = useNavigate()

  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const res = await http.get(`/Users/${userId}`)
      return res?.data
    },
  })

  if (isLoading) {
    return (
      <div className='flex flex-1 items-center justify-center rounded-lg border'>
        <div className='flex flex-col items-center gap-2 text-center'>
          <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
          <p className='text-sm text-muted-foreground'>Loading user details...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className='flex flex-1 items-center justify-center rounded-lg border'>
        <div className='flex flex-col items-center gap-2 text-center'>
          <p className='text-sm text-muted-foreground'>User not found</p>
          <Button variant='outline' onClick={() => navigate({ to: '/users' })}>
            <ArrowLeft className='h-4 w-4 mr-2' />
            Back to Users
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center gap-4'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => navigate({ to: '/users' })}
        >
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>
            {user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User Details'}
          </h1>
          <p className='text-muted-foreground'>View complete user information</p>
        </div>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <User className='h-5 w-5' />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>ID</p>
                <p className='text-sm font-semibold'>{user.id}</p>
              </div>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Name</p>
                <p className='text-sm font-semibold'>{user.name || 'Not set'}</p>
              </div>
              <div>
                <p className='text-sm font-medium text-muted-foreground flex items-center gap-1'>
                  <Mail className='h-3 w-3' />
                  Email
                </p>
                <p className='text-sm font-semibold'>{user.email || 'Not set'}</p>
              </div>
              <div>
                <p className='text-sm font-medium text-muted-foreground flex items-center gap-1'>
                  <Phone className='h-3 w-3' />
                  Phone
                </p>
                <p className='text-sm font-semibold'>{user.phoneNumber || 'Not set'}</p>
              </div>
              {user.alternatePhone && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Alternate Phone</p>
                  <p className='text-sm font-semibold'>{user.alternatePhone}</p>
                </div>
              )}
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Gender</p>
                <p className='text-sm font-semibold'>{user.genderName || 'Not set'}</p>
              </div>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Marital Status</p>
                <p className='text-sm font-semibold'>{user.maritalStatusName || 'Not set'}</p>
              </div>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Status</p>
                <Badge
                  variant={user.isActive ? 'default' : 'secondary'}
                  className={cn(
                    user.isActive
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                  )}
                >
                  {user.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
            {user.bio && (
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Bio</p>
                <p className='text-sm'>{user.bio}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact & Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <MapPin className='h-5 w-5' />
              Contact & Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              {user.address && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground flex items-center gap-1'>
                    <MapPin className='h-3 w-3' />
                    Address
                  </p>
                  <p className='text-sm'>{user.address}</p>
                </div>
              )}
              {user.nationality && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Nationality</p>
                  <p className='text-sm font-semibold'>{user.nationality}</p>
                </div>
              )}
              {user.nidOrPassport && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>NID/Passport</p>
                  <p className='text-sm font-semibold'>{user.nidOrPassport}</p>
                </div>
              )}
              <div>
                <p className='text-sm font-medium text-muted-foreground'>User Role</p>
                <p className='text-sm font-semibold'>{user.userRoleName || 'Not set'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Employment Information */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Briefcase className='h-5 w-5' />
              Employment Information
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              {user.jobTitle && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Job Title</p>
                  <p className='text-sm font-semibold'>{user.jobTitle}</p>
                </div>
              )}
              {user.department && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Department</p>
                  <p className='text-sm font-semibold'>{user.department}</p>
                </div>
              )}
              {user.officeLocation && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Office Location</p>
                  <p className='text-sm font-semibold'>{user.officeLocation}</p>
                </div>
              )}
              {user.employmentType && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Employment Type</p>
                  <p className='text-sm font-semibold'>{user.employmentType}</p>
                </div>
              )}
              {user.hireDate && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground flex items-center gap-1'>
                    <Calendar className='h-3 w-3' />
                    Hire Date
                  </p>
                  <p className='text-sm font-semibold'>
                    {format(new Date(user.hireDate), 'MMM dd, yyyy')}
                  </p>
                </div>
              )}
              {user.probationEndDate && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Probation End Date</p>
                  <p className='text-sm font-semibold'>
                    {format(new Date(user.probationEndDate), 'MMM dd, yyyy')}
                  </p>
                </div>
              )}
              {user.salary && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Salary</p>
                  <p className='text-sm font-semibold'>{user.salary}</p>
                </div>
              )}
              {user.workShift && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Work Shift</p>
                  <p className='text-sm font-semibold'>{user.workShift}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contact */}
        {(user.emergencyContactName || user.emergencyContactPhone) && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Phone className='h-5 w-5' />
                Emergency Contact
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 gap-4'>
                {user.emergencyContactName && (
                  <div>
                    <p className='text-sm font-medium text-muted-foreground'>Contact Name</p>
                    <p className='text-sm font-semibold'>{user.emergencyContactName}</p>
                  </div>
                )}
                {user.emergencyContactPhone && (
                  <div>
                    <p className='text-sm font-medium text-muted-foreground'>Contact Phone</p>
                    <p className='text-sm font-semibold'>{user.emergencyContactPhone}</p>
                  </div>
                )}
                {user.emergencyRelation && (
                  <div>
                    <p className='text-sm font-medium text-muted-foreground'>Relation</p>
                    <p className='text-sm font-semibold'>{user.emergencyRelation}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Calendar className='h-5 w-5' />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              {user.createdAt && (
                <div>
                  <p className='text-sm font-medium text-muted-foreground'>Created At</p>
                  <p className='text-sm font-semibold'>
                    {format(new Date(user.createdAt), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

