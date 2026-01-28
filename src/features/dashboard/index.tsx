import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Loader2 } from 'lucide-react'
import http from '@/utils/BaseURL'
import { HeaderActions } from '@/components/header-actions'
import { WorkingHoursStats } from './components/working-hours-stats'
import { MonthlyHolidays } from './components/monthly-holidays'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { WorkingHoursChart } from './components/working-hours-chart'
import { EmployeeStatus } from './components/employee-status'
import { LeaveStatusChart } from './components/leave-status-chart'
import { EmployeeDistributionChart } from './components/employee-distribution-chart'
import { MonthlyLeaveTrends } from './components/monthly-leave-trends'
import { WorksheetSummary } from './components/worksheet-summary'
import { WorksheetLocationChart } from './components/worksheet-location-chart'
import { WorksheetEmployeeHours } from './components/worksheet-employee-hours'
import { Users, Calendar, Clock, TrendingUp, AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { format } from 'date-fns'
import { useEffect, useState } from 'react'

interface WorkRecord {
  id?: string
  employeeId: string
  date: string
  task: string
  workingHours: number
  workLocation: 'office' | 'remote'
}

interface DashboardData {
  totalEmployees: number
  activeEmployees: number
  inactiveEmployees: number
  totalLeaves: number
  pendingLeaves: number
  approvedLeaves: number
  rejectedLeaves: number
  upcomingLeaves: number
  totalWorkHours: number
  averageHoursPerDay: number
  workingDays: number
  attendanceDays: number
  employeeData?: {
    userId: number
    name: string
    todayHours: number
    monthHours: number
    averageHoursPerDay: number
    attendanceDays: number
    pendingLeaves: number
    upcomingLeaves: number
    leaveDaysThisMonth: number
  }
  employeeSummaries?: Array<{
    userId: number
    name: string
    email: string
    department: string | null
    isActive: boolean
    totalHours: number
    attendanceDays: number
    pendingLeaves: number
    approvedLeaves: number
  }>
  upcomingHolidays: Array<{
    id: number
    name: string
    date: string
    description: string | null
    isActive: boolean
    createdAt: string
  }>
  recentAnnouncements: Array<{
    id: number
    title: string
    content: string
    authorId: number
    authorName: string | null
    priority: string
    isActive: boolean
    targetAudience: string
    createdAt: string
    updatedAt: string | null
  }>
}

export function Dashboard() {
  const { user } = useAuthStore((state) => state.auth)
  const userRole = user?.userRole
  const userId = user?.id
  const isAdmin = userRole === 1

  // Fetch dashboard data
  const { data: dashboardData, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard', userId],
    queryFn: async () => {
      try {
        const res = await http.get('/Dashboard')
        return res?.data || {}
      } catch (error: any) {
        if (error.response?.status === 404) {
          return {} as DashboardData
        }
        throw error
      }
    },
    enabled: !!userId,
  })

  // Load work records from localStorage (for work hours calculation)
  const [workRecords, setWorkRecords] = useState<WorkRecord[]>([])
  
  useEffect(() => {
    if (typeof window === 'undefined') return
    const stored = window.localStorage.getItem('workRecords')
    if (!stored) return
    try {
      const parsed = JSON.parse(stored) as WorkRecord[]
      // Filter by user if employee
      if (!isAdmin && userId) {
        const filtered = parsed.filter(
          (record) => String(record.employeeId) === String(userId)
        )
        setWorkRecords(filtered)
      } else {
        setWorkRecords(parsed)
      }
    } catch {
      setWorkRecords([])
    }
  }, [isAdmin, userId])

  // Fetch leaves for employee status component
  const { data: leaves = [] } = useQuery({
    queryKey: ['Leave', userId],
    queryFn: async () => {
      try {
        const res = await http.get('/Leave')
        return res?.data?.map((leave: any) => ({
          id: leave.id,
          employeeId: leave.employeeId || leave.userId,
          status: leave.status || leave.statusName || 'Pending',
          startDate: leave.startDate,
          endDate: leave.endDate,
          days: leave.numberOfDays || leave.days || 0,
        })) || []
      } catch (error: any) {
        if (error.response?.status === 404) {
          return []
        }
        throw error
      }
    },
    enabled: !!userId,
  })

  // Map dashboard holidays to component format
  const holidays = (dashboardData?.upcomingHolidays || []).map((h) => ({
    id: h.id,
    name: h.name,
    isActive: h.isActive,
    date: h.date,
    description: h.description || '',
  }))

  const filteredAnnouncements = dashboardData?.recentAnnouncements || []
  const latestAnnouncement =
    filteredAnnouncements && filteredAnnouncements.length > 0
      ? [...filteredAnnouncements].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )[0]
      : null

  return (
    <>
      <Header>
        <HeaderActions />
      </Header>

      <Main>
        <div className='mb-6 space-y-2'>
          <h1 className='text-3xl font-bold tracking-tight'>Dashboard</h1>
          <p className='text-muted-foreground'>
            {isAdmin
              ? `Welcome back! Here's the overview of all employees for ${format(
                  new Date(),
                  'MMMM yyyy',
                )}.`
              : `Welcome back, ${
                  user?.name || 'Employee'
                }! Here's your work summary for ${format(
                  new Date(),
                  'MMMM yyyy',
                )}.`}
          </p>

          {latestAnnouncement && (
            <div className='mt-2 overflow-hidden rounded-md border bg-muted/70'>
              <div className='flex items-center gap-2 border-b bg-primary/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-primary'>
                <span>Latest Announcement</span>
                {latestAnnouncement.priority && (
                  <span className='rounded bg-primary/10 px-1.5 text-[10px] uppercase tracking-wide text-primary'>
                    {latestAnnouncement.priority}
                  </span>
                )}
              </div>
              <div className='relative flex items-center px-3 py-2 text-sm'>
                <div className='w-full overflow-hidden'>
                  <div className='animate-[marquee_18s_linear_infinite] whitespace-nowrap'>
                    <span className='font-medium'>
                      {latestAnnouncement.title}:{' '}
                    </span>
                    <span className='text-muted-foreground'>
                      {latestAnnouncement.content}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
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
            {/* Admin Summary Cards */}
            {isAdmin && dashboardData && (
              <>
                <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Total Employees</CardTitle>
                      <Users className='h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.totalEmployees}</div>
                      <p className='text-xs text-muted-foreground'>
                        {dashboardData.activeEmployees} active, {dashboardData.inactiveEmployees} inactive
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Total Leaves</CardTitle>
                      <Calendar className='h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.totalLeaves}</div>
                      <p className='text-xs text-muted-foreground'>
                        {dashboardData.pendingLeaves} pending approval
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Approved Leaves</CardTitle>
                      <CheckCircle2 className='h-4 w-4 text-green-600' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.approvedLeaves}</div>
                      <p className='text-xs text-muted-foreground'>
                        {dashboardData.upcomingLeaves} upcoming
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Rejected Leaves</CardTitle>
                      <XCircle className='h-4 w-4 text-red-600' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.rejectedLeaves}</div>
                      <p className='text-xs text-muted-foreground'>
                        Total rejected requests
                      </p>
                    </CardContent>
                  </Card>
                </div>
                
                {/* Additional Admin Stats */}
                <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Active Employees</CardTitle>
                      <TrendingUp className='h-4 w-4 text-green-600' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.activeEmployees}</div>
                      <p className='text-xs text-muted-foreground'>
                        {dashboardData.totalEmployees > 0 
                          ? `${Math.round((dashboardData.activeEmployees / dashboardData.totalEmployees) * 100)}% of total`
                          : '0% of total'}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Pending Leaves</CardTitle>
                      <AlertCircle className='h-4 w-4 text-yellow-600' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.pendingLeaves}</div>
                      <p className='text-xs text-muted-foreground'>
                        Requires immediate attention
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Upcoming Leaves</CardTitle>
                      <Clock className='h-4 w-4 text-blue-600' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.upcomingLeaves}</div>
                      <p className='text-xs text-muted-foreground'>
                        Approved future leaves
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                      <CardTitle className='text-sm font-medium'>Inactive Employees</CardTitle>
                      <Users className='h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                      <div className='text-2xl font-bold'>{dashboardData.inactiveEmployees}</div>
                      <p className='text-xs text-muted-foreground'>
                        Currently inactive
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {/* Working Hours Statistics - Only for employees */}
            {!isAdmin && <WorkingHoursStats workRecords={workRecords} />}

            {/* Employee Status - Only for employees */}
            {!isAdmin && (
              <EmployeeStatus
                leaves={leaves as any[]}
                workRecords={workRecords}
              />
            )}

            {/* Main Content Grid */}
            {isAdmin ? (
              <>
                {/* Admin Charts Grid */}
                <div className='grid gap-6 lg:grid-cols-2'>
                  <LeaveStatusChart
                    pendingLeaves={dashboardData?.pendingLeaves || 0}
                    approvedLeaves={dashboardData?.approvedLeaves || 0}
                    rejectedLeaves={dashboardData?.rejectedLeaves || 0}
                  />
                  <MonthlyLeaveTrends />
                </div>
                
                <EmployeeDistributionChart
                  employeeSummaries={dashboardData?.employeeSummaries}
                />

                {/* Work Sheet Summary Section */}
                <div className='space-y-4'>
                  <div>
                    <h2 className='text-xl font-semibold tracking-tight mb-2'>Work Sheet Summary</h2>
                    <p className='text-sm text-muted-foreground'>
                      Overview of employee work records and hours
                    </p>
                  </div>
                  
                  <WorksheetSummary workRecords={workRecords} />
                  
                  <div className='grid gap-6 lg:grid-cols-2'>
                    <WorksheetLocationChart workRecords={workRecords} />
                    <WorksheetEmployeeHours workRecords={workRecords} />
                  </div>
                </div>
                
                {/* Admin Content Grid */}
                <div className='grid gap-6 lg:grid-cols-3'>
                  <div className='lg:col-span-2 space-y-4'>
                    {/* Employee Summaries Table */}
                    {dashboardData?.employeeSummaries && dashboardData.employeeSummaries.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle className='text-lg'>All Employees Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className='space-y-2'>
                            {dashboardData.employeeSummaries.map((emp) => (
                              <div
                                key={emp.userId}
                                className='flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors'
                              >
                                <div className='flex-1'>
                                  <p className='text-sm font-medium'>{emp.name}</p>
                                  <p className='text-xs text-muted-foreground'>
                                    {emp.email} • {emp.department || 'No Department'}
                                  </p>
                                </div>
                                <div className='flex items-center gap-4 text-right'>
                                  <div>
                                    <p className='text-xs text-muted-foreground'>Status</p>
                                    <p className={`text-sm font-semibold ${emp.isActive ? 'text-green-600' : 'text-red-600'}`}>
                                      {emp.isActive ? 'Active' : 'Inactive'}
                                    </p>
                                  </div>
                                  <div>
                                    <p className='text-xs text-muted-foreground'>Leaves</p>
                                    <div className='flex items-center gap-2'>
                                      <span className='text-sm font-semibold text-yellow-600'>
                                        {emp.pendingLeaves} pending
                                      </span>
                                      <span className='text-sm text-muted-foreground'>•</span>
                                      <span className='text-sm font-semibold text-green-600'>
                                        {emp.approvedLeaves} approved
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                  
                  <div className='space-y-4'>
                    <MonthlyHolidays holidays={holidays} />
                    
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
              </>
            ) : (
              <div className='grid gap-6 lg:grid-cols-7'>
                {/* Working Hours Chart - Only for employees */}
                <div className='lg:col-span-4'>
                  <WorkingHoursChart workRecords={workRecords} />
                </div>

                {/* Right column: Holidays + Announcements */}
                <div className='lg:col-span-3 space-y-4'>
                  <MonthlyHolidays holidays={holidays} />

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
            )}
          </div>
        )}
      </Main>
    </>
  )
}
