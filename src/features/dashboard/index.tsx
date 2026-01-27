import { useQuery } from '@tanstack/react-query'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Loader2 } from 'lucide-react'
import http from '@/utils/BaseURL'
import { WorkingHoursStats } from './components/working-hours-stats'
import { MonthlyHolidays } from './components/monthly-holidays'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { WorkingHoursChart } from './components/working-hours-chart'
import { EmployeeStatus } from './components/employee-status'
import { useAuthStore } from '@/stores/auth-store'
import { format } from 'date-fns'

interface WorkRecord {
  id?: string
  employeeId: string
  date: string
  task: string
  workingHours: number
  workLocation: 'office' | 'remote'
}

interface Holiday {
  id: number
  name: string
  isActive: boolean
  date: string
  description: string
}

interface LeaveRequest {
  id: number
  employeeId: number
  status: 'Pending' | 'Approved' | 'Rejected'
  startDate: string
  endDate: string
  days: number
}

export function Dashboard() {
  const { user } = useAuthStore((state) => state.auth)

  // Fetch work records
  const { data: workRecords = [], isLoading: isLoadingRecords } = useQuery({
    queryKey: ['workRecords'],
    queryFn: async () => {
      try {
        const res = await http.get('/WorkDay')
        // Map to WorkRecord format if needed
        return res?.data || []
      } catch (error: any) {
        if (error.response?.status === 404) {
          return []
        }
        throw error
      }
    },
  })

  // Fetch holidays
  const { data: holidays = [], isLoading: isLoadingHolidays } = useQuery({
    queryKey: ['Holiday'],
    queryFn: async () => {
      try {
        const res = await http.get('/Holiday')
        return res?.data || []
      } catch (error: any) {
        if (error.response?.status === 404) {
          return []
        }
        throw error
      }
    },
  })

  // Fetch announcements for dashboard (last 2)
  const { data: announcements = [] } = useQuery({
    queryKey: ['announcements', 'dashboard'],
    queryFn: async () => {
      try {
        const res = await http.get('/Announcement')
        return res?.data || []
      } catch {
        return []
      }
    },
  })

  const userRole = user?.userRole
  const filteredAnnouncements = (announcements as any[])
    .filter((a) => a.isActive)
    .filter((a) => {
      if (!a.targetAudience || a.targetAudience === 'all') return true
      if (userRole === 1 && a.targetAudience === 'admin') return true
      if (userRole === 2 && a.targetAudience === 'employee') return true
      return false
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt ?? 0).getTime() -
        new Date(a.createdAt ?? 0).getTime()
    )
    .slice(0, 2)

  // Fetch leave requests
  const { data: leaves = [], isLoading: isLoadingLeaves } = useQuery({
    queryKey: ['Leave'],
    queryFn: async () => {
      try {
        const res = await http.get('/Leave')
        return res?.data?.map((leave: any) => ({
          id: leave.id,
          employeeId: leave.employeeId || leave.userId,
          status: leave.status || 'Pending',
          startDate: leave.startDate,
          endDate: leave.endDate,
          days: leave.days || leave.totalDays || 0,
        })) || []
      } catch (error: any) {
        if (error.response?.status === 404) {
          return []
        }
        throw error
      }
    },
  })

  const isLoading = isLoadingRecords || isLoadingHolidays || isLoadingLeaves

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='mb-6 space-y-1'>
          <h1 className='text-3xl font-bold tracking-tight'>Dashboard</h1>
          <p className='text-muted-foreground'>
            Welcome back, {user?.name || 'Employee'}! Here's your work summary for{' '}
            {format(new Date(), 'MMMM yyyy')}.
          </p>
        </div>

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
              <p className='text-sm text-muted-foreground'>Loading dashboard...</p>
            </div>
          </div>
        ) : (
          <div className='space-y-6'>
            {/* Working Hours Statistics */}
            <WorkingHoursStats workRecords={workRecords as WorkRecord[]} />

            {/* Employee Status Cards */}
            <EmployeeStatus
              leaves={leaves as LeaveRequest[]}
              workRecords={workRecords}
            />

            {/* Main Content Grid */}
            <div className='grid gap-6 lg:grid-cols-7'>
              {/* Working Hours Chart */}
              <div className='lg:col-span-4'>
                <WorkingHoursChart workRecords={workRecords as WorkRecord[]} />
              </div>

              {/* Right column: Holidays + Announcements */}
              <div className='space-y-4 lg:col-span-3'>
                <MonthlyHolidays holidays={holidays as Holiday[]} />

                {filteredAnnouncements.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className='text-sm'>
                        Latest Announcements
                      </CardTitle>
                    </CardHeader>
                    <CardContent className='space-y-3'>
                      {filteredAnnouncements.map((a) => (
                        <div key={a.id} className='space-y-1'>
                          <div className='flex items-center justify-between gap-2'>
                            <span className='text-sm font-medium truncate'>
                              {a.title}
                            </span>
                            {a.priority && (
                              <span className='rounded bg-primary/10 px-1.5 text-[10px] uppercase tracking-wide text-primary'>
                                {a.priority}
                              </span>
                            )}
                          </div>
                          <p className='line-clamp-2 text-xs text-muted-foreground'>
                            {a.content}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        )}
      </Main>
    </>
  )
}
