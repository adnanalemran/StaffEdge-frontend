import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface EmployeeDistributionChartProps {
  employeeSummaries?: Array<{
    userId: number
    name: string
    email: string
    department: string | null
    isActive: boolean
    pendingLeaves: number
    approvedLeaves: number
  }>
}

export function EmployeeDistributionChart({
  employeeSummaries = [],
}: EmployeeDistributionChartProps) {
  const chartData = useMemo(() => {
    // Group by department
    const departmentMap = new Map<string, { employees: number; pending: number; approved: number }>()
    
    employeeSummaries.forEach((emp) => {
      const dept = emp.department || 'No Department'
      const existing = departmentMap.get(dept) || { employees: 0, pending: 0, approved: 0 }
      
      departmentMap.set(dept, {
        employees: existing.employees + 1,
        pending: existing.pending + emp.pendingLeaves,
        approved: existing.approved + emp.approvedLeaves,
      })
    })

    return Array.from(departmentMap.entries())
      .map(([name, data]) => ({
        name: name.length > 15 ? `${name.substring(0, 15)}...` : name,
        fullName: name,
        employees: data.employees,
        pendingLeaves: data.pending,
        approvedLeaves: data.approved,
      }))
      .sort((a, b) => b.employees - a.employees)
  }, [employeeSummaries])

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Employee Distribution by Department</CardTitle>
          <CardDescription>
            Number of employees and leaves per department
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex h-[300px] items-center justify-center text-muted-foreground'>
            No department data available
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Employee Distribution by Department</CardTitle>
        <CardDescription>
          Number of employees and leaves per department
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
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className='rounded-lg border bg-background p-2 shadow-sm'>
                      <div className='grid gap-2'>
                        <div className='font-medium'>{data.fullName}</div>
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
            <Bar
              dataKey='employees'
              fill='#3b82f6'
              radius={[4, 4, 0, 0]}
              name='Employees'
            />
            <Bar
              dataKey='pendingLeaves'
              fill='#f59e0b'
              radius={[4, 4, 0, 0]}
              name='Pending Leaves'
            />
            <Bar
              dataKey='approvedLeaves'
              fill='#10b981'
              radius={[4, 4, 0, 0]}
              name='Approved Leaves'
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
