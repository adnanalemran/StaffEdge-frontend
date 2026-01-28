import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { Clock, LogIn, LogOut, Calendar } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import http from '@/utils/BaseURL'
import { formatBdDate, formatBdTime } from '@/lib/bd-time'
import { useAuthStore } from '@/stores/auth-store'
import { useEffect, useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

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
  const queryClient = useQueryClient()
  const [selectedDate] = useState<Date | null>(null)
  const [workedSecondsToday, setWorkedSecondsToday] = useState(0)
  const [workLocation, setWorkLocation] = useState<'office' | 'remote'>('office')

  // Get today's attendance
  const { data: todayAttendance, isLoading: isLoadingToday } = useQuery<AttendanceData>({
    queryKey: ['attendance', 'today', userId],
    queryFn: async () => {
      const res = await http.get('/Attendance/today')
      return res.data
    },
    enabled: !!userId,
  })

  // Get attendance history (full history for the employee from backend)
  const {
    data: attendanceHistory = [],
    isLoading: isLoadingHistory,
  } = useQuery<AttendanceData[]>({
    queryKey: ['attendance', 'history', userId],
    queryFn: async () => {
      const res = await http.get(`/Attendance/employee/${userId}`)
      return res.data || []
    },
    enabled: !!userId,
  })

  const parseDurationToSeconds = (duration?: string) => {
    if (!duration) return 0
    const parts = duration.split(':')
    if (parts.length >= 2) {
      const hours = parseInt(parts[0] || '0', 10)
      const minutes = parseInt(parts[1] || '0', 10)
      const seconds = parseInt(parts[2] || '0', 10)
      return hours * 3600 + minutes * 60 + seconds
    }
    return 0
  }

  // Clock In mutation
  const clockInMutation = useMutation({
    mutationFn: async (data: {
      workLocation?: string
      notes?: string
      clientClockInTime: string
    }) => {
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
    clockInMutation.mutate({
      workLocation,
      clientClockInTime: new Date().toISOString(),
    })
  }

  const handleClockOut = () => {
    clockOutMutation.mutate({})
  }

  // Compute and update today's worked seconds (live countdown while clocked in)
  useEffect(() => {
    const computeWorkedSeconds = () => {
      if (!todayAttendance?.clockInTime) {
        setWorkedSecondsToday(0)
        return
      }

      const startMs = new Date(todayAttendance.clockInTime).getTime()
      const endMs = todayAttendance.clockOutTime
        ? new Date(todayAttendance.clockOutTime).getTime()
        : Date.now()

      let totalSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000))
      totalSeconds -= parseDurationToSeconds(todayAttendance.breakDuration)

      setWorkedSecondsToday(Math.max(0, totalSeconds))
    }

    computeWorkedSeconds()

    if (isClockedIn) {
      const id = setInterval(computeWorkedSeconds, 1000)
      return () => clearInterval(id)
    }
  }, [isClockedIn, todayAttendance])

  const formatSeconds = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    const pad = (n: number) => n.toString().padStart(2, '0')

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  }

  const formatTime = (timeString?: string) => {
    if (!timeString) return 'N/A'
    return formatBdTime(timeString)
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
          <NotificationBell />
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
              <CardDescription>{formatBdDate(new Date())}</CardDescription>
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

                  {/* Work location selector before starting */}
                  {!isClockedIn && !todayAttendance.clockOutTime && (
                    <div className='grid max-w-xs gap-2'>
                      <p className='text-xs font-medium uppercase text-muted-foreground'>
                        Work Location
                      </p>
                      <Select
                        value={workLocation}
                        onValueChange={(value) =>
                          setWorkLocation(value as 'office' | 'remote')
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder='Select location' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='office'>Office</SelectItem>
                          <SelectItem value='remote'>Remote</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Today summary bar: total working time and break time */}
                  <div className='grid gap-4 md:grid-cols-2'>
                    <div>
                      <p className='text-xs font-medium uppercase text-muted-foreground'>
                        Today&apos;s Working Time
                      </p>
                      <div className='mt-1 h-2 w-full overflow-hidden rounded-full bg-muted'>
                        <div
                          className='h-full bg-primary transition-all'
                          style={{
                            width: `${Math.min(
                              100,
                              (workedSecondsToday / (8 * 60 * 60)) * 100 || 0,
                            )}%`,
                          }}
                        />
                      </div>
                      <p className='mt-1 text-sm font-semibold'>
                        {formatSeconds(workedSecondsToday)}
                      </p>
                    </div>

                    <div>
                      <p className='text-xs font-medium uppercase text-muted-foreground'>
                        Break Time Today
                      </p>
                      <div className='mt-1 h-2 w-full overflow-hidden rounded-full bg-muted'>
                        <div
                          className='h-full bg-muted-foreground/40 transition-all'
                          style={{
                            width: `${Math.min(
                              100,
                              (parseDurationToSeconds(todayAttendance.breakDuration) /
                                (2 * 60 * 60)) *
                                100 || 0,
                            )}%`,
                          }}
                        />
                      </div>
                      <p className='mt-1 text-sm font-semibold'>
                        {todayAttendance.breakDuration
                          ? formatDuration(todayAttendance.breakDuration)
                          : '00:00:00'}
                      </p>
                    </div>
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
                        <TableCell>{formatBdDate(record.clockInTime)}</TableCell>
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
