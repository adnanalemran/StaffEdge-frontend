import { useMemo } from 'react'
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'

interface Leave {
  id: number
  employeeId: number
  status: number
  startDate: string
  endDate: string
  numberOfDays: number
}

export function MonthlyLeaveTrends() {
  const { data: leaves = [] } = useQuery<Leave[]>({
    queryKey: ['Leave'],
    queryFn: async () => {
      try {
        const res = await http.get('/Leave')
        return res?.data || []
      } catch {
        return []
      }
    },
  })

  const chartData = useMemo(() => {
    const now = new Date()
    const months = []
    
    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i)
      const monthStart = startOfMonth(monthDate)
      const monthEnd = endOfMonth(monthDate)
      
      const monthLeaves = leaves.filter((leave) => {
        const startDate = new Date(leave.startDate)
        return startDate >= monthStart && startDate <= monthEnd
      })
      
      months.push({
        month: format(monthDate, 'MMM yyyy'),
        pending: monthLeaves.filter((l) => l.status === 1).length,
        approved: monthLeaves.filter((l) => l.status === 2).length,
        rejected: monthLeaves.filter((l) => l.status === 3).length,
        total: monthLeaves.length,
      })
    }
    
    return months
  }, [leaves])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Leave Trends</CardTitle>
        <CardDescription>
          Leave requests over the last 6 months
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className='flex h-[300px] items-center justify-center text-muted-foreground'>
            No leave data available
          </div>
        ) : (
          <ResponsiveContainer width='100%' height={350}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray='3 3' className='stroke-muted' />
              <XAxis
                dataKey='month'
                stroke='#888888'
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke='#888888'
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className='rounded-lg border bg-background p-2 shadow-sm'>
                        <div className='grid gap-2'>
                          {payload.map((entry, index) => (
                            <div key={index} className='flex items-center gap-2'>
                              <div
                                className='h-2 w-2 rounded-full'
                                style={{ backgroundColor: entry.color }}
                              />
                              <span className='text-sm text-muted-foreground'>
                                {entry.name}:{' '}
                                <span className='font-medium text-foreground'>
                                  {entry.value}
                                </span>
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend />
              <Line
                type='monotone'
                dataKey='pending'
                stroke='#f59e0b'
                strokeWidth={2}
                name='Pending'
                dot={{ r: 4 }}
              />
              <Line
                type='monotone'
                dataKey='approved'
                stroke='#10b981'
                strokeWidth={2}
                name='Approved'
                dot={{ r: 4 }}
              />
              <Line
                type='monotone'
                dataKey='rejected'
                stroke='#ef4444'
                strokeWidth={2}
                name='Rejected'
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
