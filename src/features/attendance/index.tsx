import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { Clock, LogIn, LogOut, MapPin, Calendar, TrendingUp } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import http from '@/utils/BaseURL'
import { useAuthStore } from '@/stores/auth-store'
import { useState } from 'react'

interface AttendanceData {
  id: number
  employeeId: number
  employeeName?: string
  clockInTime: string
  clockOutTime?: string
  breakDuration?: string
  totalWorkHours?: string
  workLocation?: string
  notes?: string
  status: number
  statusName?: string
}

export function Attendance() {
  const { user } = useAuthStore((state) => state.auth)
  const userId = user?.id
  const isAdmin = user?.userRole === 1
  const queryClient = useQueryClient()
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  // Get today's attendance
  const { data: todayAttendance, isLoading: isLoadingToday } = useQuery<AttendanceData>({
    queryKey: ['attendance', 'today', userId],
    queryFn: async () => {
      const res = await http.get('/Attendance/today')
      return res.data
    },
    enabled: !!userId,
  })

  // Get attendance history
  const { data: attendanceHistory = [], isLoading: isLoadingHistory } = useQuery<AttendanceData[]>({
    queryKey: ['attendance', 'history', userId, selectedDate],
    queryFn: async () => {
      const startDate = selectedDate 
        ? format(selectedDate, 'yyyy-MM-dd')
        : format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')
      const endDate = format(new Date(), 'yyyy-MM-dd')
      
      const res = await http.get(`/Attendance/employee/${userId}`, {
        params: { startDate, endDate }
      })
      return res.data || []
    },
    enabled: !!userId,
  })

  // Clock In mutation
  const clockInMutation = useMutation({
    mutationFn: async (data: { workLocation?: string; notes?: string }) => {
      const res = await http.post('/Attendance/clock-in', data)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] })
      toast.success('Clocked in successfully!')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to clock in')
    },
  })

  // Clock Out mutation
  const clockOutMutation = useMutation({
    mutationFn: async (data: { breakDuration?: string; notes?: string }) => {
      const res = await http.post('/Attendance/clock-out', data)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] })
      toast.success('Clocked out successfully!')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to clock out')
    },
  })

  const isClockedIn = todayAttendance?.clockOutTime == null && todayAttendance?.clockInTime != null

  const handleClockIn = () => {
    clockInMutation.mutate({ workLocation: 'office' })
  }

  const handleClockOut = () => {
    clockOutMutation.mutate({})
  }

  const formatTime = (timeString?: string) => {
    if (!timeString) return 'N/A'
    return format(new Date(timeString), 'hh:mm a')
  }

  const formatDuration = (duration?: string) => {
    if (!duration) return 'N/A'
    // Parse TimeSpan format (HH:mm:ss) or ISO duration
    const parts = duration.split(':')
    if (parts.length >= 2) {
      return `${parts[0]}h ${parts[1]}m`
    }
    return duration
  }

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ml-auto flex items-center gap-2'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>
      <Main>
        <div className='space-y-6 p-6'>
          <div>
            <h1 className='text-3xl font-bold tracking-tight'>Attendance</h1>
            <p className='text-muted-foreground'>Track your clock in and clock out times</p>
          </div>

          {/* Today's Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Clock className='h-5 w-5' />
                Today's Attendance
              </CardTitle>
              <CardDescription>
                {format(new Date(), 'EEEE, MMMM d, yyyy')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingToday ? (
                <div className='text-center py-8'>Loading...</div>
              ) : todayAttendance?.clockInTime ? (
                <div className='space-y-4'>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <p className='text-sm text-muted-foreground'>Clock In</p>
                      <p className='text-lg font-semibold'>{formatTime(todayAttendance.clockInTime)}</p>
                    </div>
                    {todayAttendance.clockOutTime && (
                      <div>
                        <p className='text-sm text-muted-foreground'>Clock Out</p>
                        <p className='text-lg font-semibold'>{formatTime(todayAttendance.clockOutTime)}</p>
                      </div>
                    )}
                    {todayAttendance.workLocation && (
                      <div>
                        <p className='text-sm text-muted-foreground'>Location</p>
                        <p className='text-lg font-semibold capitalize'>{todayAttendance.workLocation}</p>
                      </div>
                    )}
                    {todayAttendance.totalWorkHours && (
                      <div>
                        <p className='text-sm text-muted-foreground'>Total Hours</p>
                        <p className='text-lg font-semibold'>{formatDuration(todayAttendance.totalWorkHours)}</p>
                      </div>
                    )}
                  </div>
                  <div className='flex gap-2'>
                    {!isClockedIn ? (
                      <Button
                        onClick={handleClockIn}
                        disabled={clockInMutation.isPending}
                        className='flex-1'
                      >
                        <LogIn className='mr-2 h-4 w-4' />
                        Clock In
                      </Button>
                    ) : (
                      <Button
                        onClick={handleClockOut}
                        disabled={clockOutMutation.isPending}
                        variant='destructive'
                        className='flex-1'
                      >
                        <LogOut className='mr-2 h-4 w-4' />
                        Clock Out
                      </Button>
                    )}
                  </div>
                  {todayAttendance.statusName && (
                    <Badge variant={todayAttendance.status === 1 ? 'default' : 'secondary'}>
                      {todayAttendance.statusName}
                    </Badge>
                  )}
                </div>
              ) : (
                <div className='text-center py-8 space-y-4'>
                  <p className='text-muted-foreground'>No attendance record for today</p>
                  <Button onClick={handleClockIn} disabled={clockInMutation.isPending}>
                    <LogIn className='mr-2 h-4 w-4' />
                    Clock In
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Attendance History */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Calendar className='h-5 w-5' />
                Attendance History
              </CardTitle>
              <CardDescription>Your attendance records for the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingHistory ? (
                <div className='text-center py-8'>Loading...</div>
              ) : attendanceHistory.length === 0 ? (
                <div className='text-center py-8 text-muted-foreground'>
                  No attendance records found
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Clock In</TableHead>
                      <TableHead>Clock Out</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendanceHistory.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          {format(new Date(record.clockInTime), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell>{formatTime(record.clockInTime)}</TableCell>
                        <TableCell>{formatTime(record.clockOutTime)}</TableCell>
                        <TableCell>{formatDuration(record.totalWorkHours)}</TableCell>
                        <TableCell>
                          <Badge variant='outline' className='capitalize'>
                            {record.workLocation || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={record.status === 1 ? 'default' : 'secondary'}>
                            {record.statusName || 'Present'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}
