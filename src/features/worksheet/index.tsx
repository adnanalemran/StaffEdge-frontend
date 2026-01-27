import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { WorksheetCalendar } from './components/worksheet-calendar'
import { WorkRecord, WorkDay, Holiday } from './types'
import http from '@/utils/BaseURL'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

export function WorkSheet() {
  const { auth } = useAuthStore()
  const userRole = auth.user?.userRole
  const userId = auth.user?.id

  // Assuming Role.Employee = 2 based on existing usage
  const isEmployee = userRole === 2

  // Fetch employees
  const { data: employees = [], isLoading: isLoadingEmployees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await http.get('/Users')
      // Map the API response to Employee type
      return (
        res?.data?.map((user: any) => ({
          id: String(user.id || user.userId),
          firstName: user.firstName || user.name?.split(' ')[0] || '',
          lastName:
            user.lastName || user.name?.split(' ').slice(1).join(' ') || '',
          email: user.email,
        })) || []
      )
    },
  })

  // Fetch work days
  const { data: workDays = [], isLoading: isLoadingWorkDays } = useQuery({
    queryKey: ['WorkDay'],
    queryFn: async () => {
      const res = await http.get('/WorkDay')
      return res?.data || []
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
        // If endpoint doesn't exist, return empty array
        if (error.response?.status === 404) {
          return []
        }
        throw error
      }
    },
  })

  // Local state for work records (stored in localStorage)
  const [workRecords, setWorkRecords] = useState<WorkRecord[]>([])

  // Load existing records from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    const stored = window.localStorage.getItem('workRecords')
    if (!stored) return
    try {
      const parsed = JSON.parse(stored) as WorkRecord[]
      setWorkRecords(parsed)
    } catch {
      // ignore parse errors and start fresh
      setWorkRecords([])
    }
  }, [])

  const persistWorkRecords = (records: WorkRecord[]) => {
    setWorkRecords(records)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('workRecords', JSON.stringify(records))
    }
  }

  const employeeIdString = userId != null ? String(userId) : null

  // If the user is an employee, only show their own data
  const visibleEmployees =
    isEmployee && employeeIdString
      ? employees.filter((emp) => String(emp.id) === employeeIdString)
      : employees

  const visibleWorkRecords =
    isEmployee && employeeIdString
      ? workRecords.filter(
          (record: WorkRecord) => String(record.employeeId) === employeeIdString
        )
      : workRecords

  const handleAddRecord = (record: WorkRecord) => {
    const id =
      record.id ||
      (typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`)

    const newRecord: WorkRecord = { ...record, id }
    const updated = [...workRecords, newRecord]
    persistWorkRecords(updated)
    toast.success('Work record added successfully')
  }

  const handleUpdateRecord = (record: WorkRecord) => {
    if (!record.id) {
      handleAddRecord(record)
      return
    }

    const updated = workRecords.map((r) =>
      r.id === record.id ? { ...r, ...record } : r
    )
    persistWorkRecords(updated)
    toast.success('Work record updated successfully')
  }

  const isLoading =
    isLoadingEmployees || isLoadingWorkDays || isLoadingHolidays

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Work Sheet</h2>
            <p className='text-muted-foreground'>
              Track and manage employee work records by day and date.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
              <p className='text-sm text-muted-foreground'>Loading...</p>
            </div>
          </div>
        ) : visibleEmployees.length === 0 ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border border-dashed'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <p className='text-sm text-muted-foreground'>
                No employees found. Please add employees first.
              </p>
            </div>
          </div>
        ) : (
          <WorksheetCalendar
            employees={visibleEmployees}
            workRecords={visibleWorkRecords}
            workDays={workDays as WorkDay[]}
            holidays={holidays as Holiday[]}
            onAddRecord={handleAddRecord}
            onUpdateRecord={handleUpdateRecord}
            isEmployeeView={isEmployee}
          />
        )}
      </Main>
    </>
  )
}

