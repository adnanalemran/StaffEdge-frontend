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
        <div className='mb-6 space-y-1'>
          <h1 className='text-2xl font-semibold tracking-tight'>Dashboard</h1>
          <p className='text-sm text-muted-foreground'>
            Welcome back, {user?.name || 'Employee'}. Overview for{' '}
            {format(new Date(), 'MMMM yyyy')}.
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
          <div className='space-y-5'>
            {/* Top summary row */}
            <section className='grid gap-4 lg:grid-cols-2'>
              <div className='rounded-xl border bg-card/60 p-4'>
                <WorkingHoursStats workRecords={workRecords as WorkRecord[]} />
              </div>
              <div className='rounded-xl border bg-card/60 p-4'>
                <EmployeeStatus
                  leaves={leaves as LeaveRequest[]}
                  workRecords={workRecords}
                />
              </div>
            </section>

            {/* Charts row */}
            <section className='grid gap-4 lg:grid-cols-7'>
              <div className='lg:col-span-4 rounded-xl border bg-card/60 p-4'>
                <WorkingHoursChart workRecords={workRecords as WorkRecord[]} />
              </div>
              <div className='lg:col-span-3 rounded-xl border bg-card/60 p-4'>
                <MonthlyHolidays holidays={holidays as Holiday[]} />
              </div>
            </section>
          </div>
        )}
      </Main>
    </>
  )
}
