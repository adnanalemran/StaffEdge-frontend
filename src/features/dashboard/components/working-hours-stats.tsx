import { useMemo } from 'react'
import { format, startOfMonth, endOfMonth, isWithinInterval, eachDayOfInterval } from 'date-fns'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Clock, Calendar, TrendingUp, Target } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

interface WorkRecord {
  id?: string
  employeeId: string
  date: string
  task: string
  workingHours: number
  workLocation: 'office' | 'remote'
}

interface WorkingHoursStatsProps {
  workRecords: WorkRecord[]
}

export function WorkingHoursStats({ workRecords }: WorkingHoursStatsProps) {
  const { user } = useAuthStore((state) => state.auth)
  const userId = user?.id?.toString()

  const stats = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)
    const today = format(now, 'yyyy-MM-dd')

    // Filter records for current user
    const userRecords = workRecords.filter(
      (record) => record.employeeId === userId
    )

    // This month's records
    const monthRecords = userRecords.filter((record) => {
      const recordDate = new Date(record.date)
      return isWithinInterval(recordDate, { start: monthStart, end: monthEnd })
    })

    // Today's records
    const todayRecords = userRecords.filter(
      (record) => format(new Date(record.date), 'yyyy-MM-dd') === today
    )

    // Calculate totals
    const monthHours = monthRecords.reduce(
      (sum, record) => sum + (record.workingHours || 0),
      0
    )
    const todayHours = todayRecords.reduce(
      (sum, record) => sum + (record.workingHours || 0),
      0
    )

    // Working days this month
    const workingDays = monthRecords.length
    const totalDaysInMonth = eachDayOfInterval({
      start: monthStart,
      end: monthEnd,
    }).length

    // Average hours per day
    const avgHoursPerDay = workingDays > 0 ? monthHours / workingDays : 0

    // Target hours (assuming 8 hours per day, 22 working days)
    const targetHours = 22 * 8

    return {
      monthHours: monthHours.toFixed(1),
      todayHours: todayHours.toFixed(1),
      workingDays,
      totalDaysInMonth,
      avgHoursPerDay: avgHoursPerDay.toFixed(1),
      targetHours,
      progress: ((monthHours / targetHours) * 100).toFixed(0),
    }
  }, [workRecords, userId])

  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Today's Hours</CardTitle>
          <Clock className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.todayHours}h</div>
          <p className='text-muted-foreground text-xs'>
            Hours worked today
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>This Month</CardTitle>
          <Calendar className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.monthHours}h</div>
          <p className='text-muted-foreground text-xs'>
            {stats.workingDays} working days
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Average/Day</CardTitle>
          <TrendingUp className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.avgHoursPerDay}h</div>
          <p className='text-muted-foreground text-xs'>
            Average hours per day
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Monthly Progress</CardTitle>
          <Target className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.progress}%</div>
          <p className='text-muted-foreground text-xs'>
            {stats.monthHours}h / {stats.targetHours}h target
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

