import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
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

export function WorkSheet() {
  const queryClient = useQueryClient()

  // Fetch employees
  const { data: employees = [], isLoading: isLoadingEmployees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await http.get('/Users')
      // Map the API response to Employee type
      return res?.data?.map((user: any) => ({
        id: user.id || user.userId,
        firstName: user.firstName || user.name?.split(' ')[0] || '',
        lastName: user.lastName || user.name?.split(' ').slice(1).join(' ') || '',
        email: user.email,
      })) || []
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

  // Fetch work records
  const { data: workRecords = [], isLoading: isLoadingRecords } = useQuery({
    queryKey: ['workRecords'],
    queryFn: async () => {
      try {
        const res = await http.get('/WorkDay')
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

  // Add work record mutation
  const addRecordMutation = useMutation({
    mutationFn: async (record: WorkRecord) => {
      const res = await http.post('/WorkDay', record)
      return res?.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workRecords'] })
      toast.success('Work record added successfully')
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Failed to add work record'
      )
    },
  })

  // Update work record mutation
  const updateRecordMutation = useMutation({
    mutationFn: async (record: WorkRecord) => {
      if (!record.id) {
        throw new Error('Record ID is required for update')
      }
      const res = await http.put(`/WorkDay/${record.id}`, record)
      return res?.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workRecords'] })
      toast.success('Work record updated successfully')
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Failed to update work record'
      )
    },
  })

  const handleAddRecord = (record: WorkRecord) => {
    addRecordMutation.mutate(record)
  }

  const handleUpdateRecord = (record: WorkRecord) => {
    updateRecordMutation.mutate(record)
  }

  const isLoading = isLoadingEmployees || isLoadingRecords || isLoadingWorkDays || isLoadingHolidays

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
        ) : employees.length === 0 ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border border-dashed'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <p className='text-sm text-muted-foreground'>
                No employees found. Please add employees first.
              </p>
            </div>
          </div>
        ) : (
          <WorksheetCalendar
            employees={employees}
            workRecords={workRecords}
            workDays={workDays as WorkDay[]}
            holidays={holidays as Holiday[]}
            onAddRecord={handleAddRecord}
            onUpdateRecord={handleUpdateRecord}
          />
        )}
      </Main>
    </>
  )
}

