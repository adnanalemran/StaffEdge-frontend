import { useMemo } from 'react'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Clock, Users, MapPin, TrendingUp } from 'lucide-react'

interface WorkRecord {
  id?: string
  employeeId: string
  date: string
  task: string
  workingHours: number
  workLocation: 'office' | 'remote'
}

interface WorksheetSummaryProps {
  workRecords: WorkRecord[]
}

export function WorksheetSummary({ workRecords }: WorksheetSummaryProps) {
  const stats = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    // Filter records for current month
    const monthRecords = workRecords.filter((record) => {
      const recordDate = new Date(record.date)
      return recordDate >= monthStart && recordDate <= monthEnd
    })

    // Calculate statistics
    const totalHours = monthRecords.reduce(
      (sum, record) => sum + (record.workingHours || 0),
      0
    )

    const uniqueEmployees = new Set(
      monthRecords.map((r) => r.employeeId)
    ).size

    const totalRecords = monthRecords.length

    const officeRecords = monthRecords.filter(
      (r) => r.workLocation === 'office'
    ).length
    const remoteRecords = monthRecords.filter(
      (r) => r.workLocation === 'remote'
    ).length

    const daysWithRecords = new Set(
      monthRecords.map((r) => format(new Date(r.date), 'yyyy-MM-dd'))
    ).size

    const averageHoursPerDay =
      daysWithRecords > 0 ? totalHours / daysWithRecords : 0

    const averageHoursPerEmployee =
      uniqueEmployees > 0 ? totalHours / uniqueEmployees : 0

    return {
      totalHours,
      totalRecords,
      uniqueEmployees,
      officeRecords,
      remoteRecords,
      daysWithRecords,
      averageHoursPerDay,
      averageHoursPerEmployee,
    }
  }, [workRecords])

  return (
    <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Work Hours</CardTitle>
          <Clock className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.totalHours.toFixed(1)}h</div>
          <p className='text-xs text-muted-foreground'>
            This month ({stats.daysWithRecords} days)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Records</CardTitle>
          <TrendingUp className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.totalRecords}</div>
          <p className='text-xs text-muted-foreground'>
            Work entries this month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Active Employees</CardTitle>
          <Users className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.uniqueEmployees}</div>
          <p className='text-xs text-muted-foreground'>
            With work records this month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Avg Hours/Day</CardTitle>
          <Clock className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>
            {stats.averageHoursPerDay.toFixed(1)}h
          </div>
          <p className='text-xs text-muted-foreground'>
            Average per day with records
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
