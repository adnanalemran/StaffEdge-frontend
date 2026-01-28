import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Clock } from 'lucide-react'
import http from '@/utils/BaseURL'
import { useAuthStore } from '@/stores/auth-store'

interface AttendanceData {
  id: number
  employeeId: number
  clockInTime: string
  clockOutTime?: string
  breakDuration?: string
  totalWorkHours?: string
}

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

const formatSeconds = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const pad = (n: number) => n.toString().padStart(2, '0')

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

export function GlobalWorkTimerOverlay() {
  const { user } = useAuthStore((state) => state.auth)
  const userId = user?.id
  const [workedSecondsToday, setWorkedSecondsToday] = useState(0)

  const { data: todayAttendance } = useQuery<AttendanceData | null>({
    queryKey: ['attendance', 'today', userId],
    queryFn: async () => {
      if (!userId) return null
      const res = await http.get('/Attendance/today')
      // When no record, backend returns { message: "No attendance record for today" }
      if (res.data && (res.data as any).clockInTime) {
        return res.data as AttendanceData
      }
      return null
    },
    enabled: !!userId,
    staleTime: 5_000,
    refetchInterval: 30_000,
  })

  const isClockedIn =
    !!todayAttendance?.clockInTime && !todayAttendance?.clockOutTime

  useEffect(() => {
    if (!todayAttendance?.clockInTime) {
      setWorkedSecondsToday(0)
      return
    }

    const computeWorkedSeconds = () => {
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

  if (!isClockedIn || workedSecondsToday <= 0) {
    return null
  }

  return (
    <div className='fixed bottom-4 right-4 z-50 flex max-w-xs items-center gap-3 rounded-lg border bg-background/95 px-4 py-3 shadow-lg backdrop-blur'>
      <Clock className='h-4 w-4 text-primary' />
      <div className='space-y-0.5'>
        <p className='text-xs text-muted-foreground'>
          You are currently clocked in
        </p>
        <p className='text-sm font-semibold'>
          Working time today: {formatSeconds(workedSecondsToday)} / 08:00:00
        </p>
      </div>
    </div>
  )
}

