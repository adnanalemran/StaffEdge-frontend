import { useMemo } from 'react'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'

interface WorkRecord {
  id?: string
  employeeId: string
  date: string
  task: string
  workingHours: number
  workLocation: 'office' | 'remote'
}

interface WorksheetEmployeeHoursProps {
  workRecords: WorkRecord[]
}

export function WorksheetEmployeeHours({
  workRecords,
}: WorksheetEmployeeHoursProps) {
  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      try {
        const res = await http.get('/Users')
        return res?.data || []
      } catch {
        return []
      }
    },
  })

  const chartData = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    // Filter records for current month
    const monthRecords = workRecords.filter((record) => {
      const recordDate = new Date(record.date)
      return recordDate >= monthStart && recordDate <= monthEnd
    })

    // Group by employee
    const employeeHoursMap = new Map<string, number>()

    monthRecords.forEach((record) => {
      const current = employeeHoursMap.get(record.employeeId) || 0
      employeeHoursMap.set(
        record.employeeId,
        current + (record.workingHours || 0)
      )
    })

    // Map to employee names
    return Array.from(employeeHoursMap.entries())
      .map(([employeeId, hours]) => {
        const employee = employees.find(
          (emp: any) => String(emp.id) === employeeId
        )
        const name = employee?.name || `Employee ${employeeId}`
        return {
          name: name.length > 15 ? `${name.substring(0, 15)}...` : name,
          fullName: name,
          hours: parseFloat(hours.toFixed(1)),
          employeeId,
        }
      })
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 10) // Top 10 employees
  }, [workRecords, employees])

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Work Hours by Employee</CardTitle>
          <CardDescription>
            Top employees by work hours this month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex h-[300px] items-center justify-center text-muted-foreground'>
            No work records available
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Work Hours by Employee</CardTitle>
        <CardDescription>
          Top employees by work hours this month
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
                        <div className='font-medium'>{data.fullName}</div>
                        <div className='flex items-center gap-2'>
                          <div className='h-2 w-2 rounded-full bg-primary' />
                          <span className='text-sm text-muted-foreground'>
                            Hours:{' '}
                            <span className='font-medium text-foreground'>
                              {data.hours}h
                            </span>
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
              fill='#3b82f6'
              radius={[4, 4, 0, 0]}
              name='Hours'
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
