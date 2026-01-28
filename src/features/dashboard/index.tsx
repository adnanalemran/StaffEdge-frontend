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
import { WorkingHoursChart } from './components/working-hours-chart'
import { EmployeeStatus } from './components/employee-status'
import { WorksheetSummary } from './components/worksheet-summary'
import { WorksheetLocationChart } from './components/worksheet-location-chart'
import { WorksheetEmployeeHours } from './components/worksheet-employee-hours'
import { MonthlyLeaveTrends } from './components/monthly-leave-trends'
import { LeaveStatusChart } from './components/leave-status-chart'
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

  const leaveStatusCounts = {
    pending: (leaves as LeaveRequest[]).filter(
      (leave) => leave.status === 'Pending'
    ).length,
    approved: (leaves as LeaveRequest[]).filter(
      (leave) => leave.status === 'Approved'
    ).length,
    rejected: (leaves as LeaveRequest[]).filter(
      (leave) => leave.status === 'Rejected'
    ).length,
  }

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center gap-3'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='mb-8 space-y-2'>
          <h1 className='text-3xl font-semibold tracking-tight'>Dashboard</h1>
          <p className='text-sm text-muted-foreground'>
            Welcome back, {user?.name || 'Employee'}. Here&apos;s your activity
            overview for {format(new Date(), 'MMMM yyyy')}.
          </p>
        </div>

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-xl border bg-muted/40'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <Loader2 className='h-6 w-6 animate-spin text-muted-foreground' />
              <p className='text-xs text-muted-foreground'>Loading dashboard…</p>
            </div>
          </div>
        ) : (
          <div className='space-y-6'>
            {/* Global + personal summary */}
            <section className='space-y-4'>
              <WorksheetSummary workRecords={workRecords as WorkRecord[]} />
              <div className='rounded-xl border bg-card/60 p-4'>
                <div className='mb-4 flex items-center justify-between'>
                  <h2 className='text-sm font-medium text-muted-foreground'>
                    Your Month at a Glance
                  </h2>
                </div>
                <WorkingHoursStats workRecords={workRecords as WorkRecord[]} />
              </div>
            </section>

            {/* Attendance + leave status cards */}
            <section className='rounded-xl border bg-card/60 p-4'>
              <div className='mb-4 flex items-center justify-between'>
                <h2 className='text-sm font-medium text-muted-foreground'>
                  Attendance &amp; Leave Overview
                </h2>
              </div>
              <EmployeeStatus
                leaves={leaves as LeaveRequest[]}
                workRecords={workRecords}
              />
            </section>

            {/* Main analytics grid */}
            <section className='grid gap-4 xl:grid-cols-3'>
              <div className='space-y-4 xl:col-span-2'>
                <div className='rounded-xl border bg-card/60 p-4'>
                  <WorkingHoursChart workRecords={workRecords as WorkRecord[]} />
                </div>
                <div className='rounded-xl border bg-card/60 p-4'>
                  <WorksheetEmployeeHours
                    workRecords={workRecords as WorkRecord[]}
                  />
                </div>
              </div>

              <div className='space-y-4'>
                <div className='rounded-xl border bg-card/60 p-4'>
                  <WorksheetLocationChart
                    workRecords={workRecords as WorkRecord[]}
                  />
                </div>
                <div className='rounded-xl border bg-card/60 p-4'>
                  <LeaveStatusChart
                    pendingLeaves={leaveStatusCounts.pending}
                    approvedLeaves={leaveStatusCounts.approved}
                    rejectedLeaves={leaveStatusCounts.rejected}
                  />
                </div>
                <div className='rounded-xl border bg-card/60 p-4'>
                  <MonthlyHolidays holidays={holidays as Holiday[]} />
                </div>
              </div>
            </section>

            {/* Trends */}
            <section className='rounded-xl border bg-card/60 p-4'>
              <MonthlyLeaveTrends />
            </section>
          </div>
        )}
      </Main>
    </>
  )
}
