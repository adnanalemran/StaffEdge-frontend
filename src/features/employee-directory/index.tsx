import { useState } from 'react'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Search as SearchIcon,
  Mail,
  Phone,
  Building2,
  Briefcase,
  MapPin,
  User
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useNavigate } from '@tanstack/react-router'
import { useUserRoles } from '@/hooks/use-user-roles'
import { useActiveDepartments } from '@/hooks/useDepartments'
import { useActiveUsers } from '@/features/users/hooks/useUsers'

export function EmployeeDirectory() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState<string>('all')
  const [roleFilter, setRoleFilter] = useState<string>('all')

  const { data: employees = [], isLoading } = useActiveUsers()
  const { data: departments = [] } = useActiveDepartments()
  const { data: userRoles } = useUserRoles()

  // Filter employees
  const filteredEmployees = employees.filter((employee: any) => {
    const matchesSearch =
      !searchQuery ||
      employee.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.department?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesDepartment =
      departmentFilter === 'all' ||
      employee.department === departmentFilter

    const matchesRole =
      roleFilter === 'all' ||
      employee.userRole?.toString() === roleFilter

    return matchesSearch && matchesDepartment && matchesRole
  })

  const getInitials = (name: string) => {
    return name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U'
  }

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <NotificationBell />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-5 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Employee Directory</h2>
            <p className='text-muted-foreground'>
              Browse and search all employees in your organization.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className='flex flex-wrap gap-3 rounded-xl border bg-card/60 p-3 sm:p-4'>
          <div className='relative flex-1 min-w-[220px]'>
            <SearchIcon className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              placeholder='Search by name, email, job title...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-9'
            />
          </div>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className='w-[180px]'>
              <SelectValue placeholder='All Departments' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Departments</SelectItem>
              {departments.map((dept: any) => (
                <SelectItem key={dept.id} value={dept.name}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className='w-[180px]'>
              <SelectValue placeholder='All Roles' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Roles</SelectItem>
              {userRoles.map((role: any) => (
                <SelectItem key={role.id} value={role.id.toString()}>
                  {role.name || `Role ${role.id}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className='text-xs text-muted-foreground'>
          Showing {filteredEmployees.length} of {employees.length} employees
        </div>

        {/* Employee Cards */}
        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-xl border bg-muted/40'>
            <p className='text-sm text-muted-foreground'>Loading employees…</p>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className='flex flex-1 items-center justify-center rounded-xl border bg-muted/40'>
            <div className='text-center space-y-1.5'>
              <p className='text-sm font-medium text-foreground'>No employees found</p>
              <p className='text-xs text-muted-foreground'>
                Try adjusting your search or filters
              </p>
            </div>
          </div>
        ) : (
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {filteredEmployees.map((employee: any) => (
              <Card
                key={employee.id}
                className='group cursor-pointer border border-border/60 bg-card/70 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-sm'
                onClick={() => navigate({ to: `/users/${employee.id}` })}
              >
                <CardContent className='p-5'>
                  <div className='flex flex-col items-center text-center space-y-4'>
                    <Avatar className='h-16 w-16 ring-2 ring-primary/10'>
                      <AvatarImage src={employee.image} alt={employee.name} />
                      <AvatarFallback className='text-lg'>
                        {getInitials(employee.name || employee.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className='space-y-1'>
                      <h3 className='text-base font-semibold'>{employee.name || 'Unknown'}</h3>
                      {employee.jobTitle && (
                        <p className='text-sm text-muted-foreground flex items-center justify-center gap-1'>
                          <Briefcase className='h-3 w-3' />
                          {employee.jobTitle}
                        </p>
                      )}
                      {employee.department && (
                        <p className='text-sm text-muted-foreground flex items-center justify-center gap-1'>
                          <Building2 className='h-3 w-3' />
                          {employee.department}
                        </p>
                      )}
                    </div>
                    <div className='flex flex-wrap justify-center gap-1.5'>
                      {employee.isActive !== undefined && (
                        <Badge variant={employee.isActive ? 'default' : 'secondary'}>
                          {employee.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      )}
                      {employee.userRoleName && (
                        <Badge variant='outline'>{employee.userRoleName}</Badge>
                      )}
                    </div>
                    <div className='w-full space-y-2 pt-2 border-t border-border/60'>
                      {employee.email && (
                        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                          <Mail className='h-4 w-4' />
                          <span className='truncate'>{employee.email}</span>
                        </div>
                      )}
                      {employee.phoneNumber && (
                        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                          <Phone className='h-4 w-4' />
                          <span>{employee.phoneNumber}</span>
                        </div>
                      )}
                      {employee.officeLocation && (
                        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                          <MapPin className='h-4 w-4' />
                          <span className='truncate'>{employee.officeLocation}</span>
                        </div>
                      )}
                    </div>
                    <Button
                      variant='outline'
                      size='sm'
                      className='w-full border-border/60 text-xs group-hover:border-primary/50'
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate({ to: `/users/${employee.id}` })
                      }}
                    >
                      <User className='h-4 w-4 mr-2' />
                      View Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </Main>
    </>
  )
}

