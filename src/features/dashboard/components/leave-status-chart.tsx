import { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface LeaveStatusChartProps {
  pendingLeaves: number
  approvedLeaves: number
  rejectedLeaves: number
}

const COLORS = ['#f59e0b', '#10b981', '#ef4444']

export function LeaveStatusChart({
  pendingLeaves,
  approvedLeaves,
  rejectedLeaves,
}: LeaveStatusChartProps) {
  const data = useMemo(
    () => [
      { name: 'Pending', value: pendingLeaves },
      { name: 'Approved', value: approvedLeaves },
      { name: 'Rejected', value: rejectedLeaves },
    ],
    [pendingLeaves, approvedLeaves, rejectedLeaves]
  )

  const total = data.reduce((sum, item) => sum + item.value, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leave Status Distribution</CardTitle>
        <CardDescription>
          Overview of all leave requests by status
        </CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <div className='flex h-[300px] items-center justify-center text-muted-foreground'>
            No leave data available
          </div>
        ) : (
          <ResponsiveContainer width='100%' height={300}>
            <PieChart>
              <Pie
                data={data}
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
                {data.map((_, index) => (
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
                              {data.value}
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
