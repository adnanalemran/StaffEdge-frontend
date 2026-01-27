import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface DepartmentAnalyticsProps {
  data: any
}

export function DepartmentAnalytics({ data }: DepartmentAnalyticsProps) {
  return (
    <div className='space-y-4'>
      {data?.departmentPerformance && data.departmentPerformance.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Department Performance</CardTitle>
            <CardDescription>Performance scores based on attendance and leave metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={400}>
              <BarChart data={data.departmentPerformance}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='departmentName' angle={-45} textAnchor='end' height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey='performanceScore' fill='#10b981' name='Performance Score' />
                <Bar dataKey='averageAttendanceRate' fill='#3b82f6' name='Attendance Rate %' />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.departmentWorkload && data.departmentWorkload.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Department Workload</CardTitle>
            <CardDescription>Task completion rates by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={400}>
              <BarChart data={data.departmentWorkload}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='departmentName' angle={-45} textAnchor='end' height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey='completedTasks' fill='#10b981' name='Completed' />
                <Bar dataKey='pendingTasks' fill='#f59e0b' name='Pending' />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
