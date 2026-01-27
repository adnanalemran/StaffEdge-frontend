import { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { startOfMonth, endOfMonth } from 'date-fns'

interface WorkRecord {
  id?: string
  employeeId: string
  date: string
  task: string
  workingHours: number
  workLocation: 'office' | 'remote'
}

interface WorksheetLocationChartProps {
  workRecords: WorkRecord[]
}

const COLORS = ['#3b82f6', '#10b981']

export function WorksheetLocationChart({
  workRecords,
}: WorksheetLocationChartProps) {
  const chartData = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    // Filter records for current month
    const monthRecords = workRecords.filter((record) => {
      const recordDate = new Date(record.date)
      return recordDate >= monthStart && recordDate <= monthEnd
    })

    const officeCount = monthRecords.filter(
      (r) => r.workLocation === 'office'
    ).length
    const remoteCount = monthRecords.filter(
      (r) => r.workLocation === 'remote'
    ).length

    return [
      { name: 'Office', value: officeCount },
      { name: 'Remote', value: remoteCount },
    ]
  }, [workRecords])

  const total = chartData.reduce((sum, item) => sum + item.value, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Work Location Distribution</CardTitle>
        <CardDescription>
          Office vs Remote work this month
        </CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <div className='flex h-[300px] items-center justify-center text-muted-foreground'>
            No work records available
          </div>
        ) : (
          <ResponsiveContainer width='100%' height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx='50%'
                cy='50%'
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill='#8884d8'
                dataKey='value'
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0]
                    return (
                      <div className='rounded-lg border bg-background p-2 shadow-sm'>
                        <div className='grid gap-2'>
                          <div className='flex items-center justify-between gap-4'>
                            <span className='text-sm font-medium'>
                              {data.name}
                            </span>
                            <span className='text-sm font-semibold'>
                              {data.value} records
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
