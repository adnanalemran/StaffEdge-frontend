import { useMemo } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval } from 'date-fns'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuthStore } from '@/stores/auth-store'

interface WorkRecord {
  id?: string
  employeeId: string
  date: string
  task: string
  workingHours: number
  workLocation: 'office' | 'remote'
}

interface WorkingHoursChartProps {
  workRecords: WorkRecord[]
}

export function WorkingHoursChart({ workRecords }: WorkingHoursChartProps) {
  const { user } = useAuthStore((state) => state.auth)
  const userId = user?.id?.toString()

  const chartData = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

    // Filter records for current user
    const userRecords = workRecords.filter(
      (record) => record.employeeId === userId
    )

    // Create a map of date to hours
    const hoursByDate = new Map<string, number>()
    userRecords.forEach((record) => {
      const recordDate = format(new Date(record.date), 'yyyy-MM-dd')
      const recordMonth = format(new Date(record.date), 'yyyy-MM')
      const currentMonth = format(now, 'yyyy-MM')

      if (recordMonth === currentMonth) {
        const existing = hoursByDate.get(recordDate) || 0
        hoursByDate.set(recordDate, existing + (record.workingHours || 0))
      }
    })

    // Create data for each day of the month
    return daysInMonth.map((day) => {
      const dateStr = format(day, 'yyyy-MM-dd')
      const dayName = format(day, 'EEE')
      const dayNumber = format(day, 'd')
      const hours = hoursByDate.get(dateStr) || 0

      return {
        name: `${dayName} ${dayNumber}`,
        date: dateStr,
        hours: parseFloat(hours.toFixed(1)),
        fullDate: format(day, 'MMM dd'),
      }
    })
  }, [workRecords, userId])

  const totalHours = useMemo(() => {
    return chartData.reduce((sum, day) => sum + day.hours, 0)
  }, [chartData])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Working Hours This Month</CardTitle>
        <CardDescription>
          Daily working hours breakdown - Total: {totalHours.toFixed(1)}h
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width='100%' height={350}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray='3 3' className='stroke-muted' />
            <XAxis
              dataKey='name'
              stroke='#888888'
              fontSize={12}
              tickLine={false}
              axisLine={false}
              angle={-45}
              textAnchor='end'
              height={80}
            />
            <YAxis
              stroke='#888888'
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}h`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className='rounded-lg border bg-background p-2 shadow-sm'>
                      <div className='grid gap-2'>
                        <div className='flex items-center justify-between gap-4'>
                          <span className='text-sm font-medium'>
                            {data.fullDate}
                          </span>
                        </div>
                        <div className='flex items-center gap-2'>
                          <div className='h-2 w-2 rounded-full bg-primary' />
                          <span className='text-sm text-muted-foreground'>
                            Hours: <span className='font-medium text-foreground'>{data.hours}h</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                }
                return null
              }}
            />
            <Bar
              dataKey='hours'
              fill='currentColor'
              radius={[4, 4, 0, 0]}
              className='fill-primary'
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

