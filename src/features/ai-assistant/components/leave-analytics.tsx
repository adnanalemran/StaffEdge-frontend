import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'

interface LeaveAnalyticsProps {
  data: any
}

const COLORS = ['#f59e0b', '#10b981', '#ef4444']

export function LeaveAnalytics({ data }: LeaveAnalyticsProps) {
  return (
    <div className='space-y-4'>
      <div className='grid gap-4 md:grid-cols-4'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Total Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.totalLeaveRequests || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Approval Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.approvalRate?.toFixed(1) || 0}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Avg Days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.averageLeaveDays?.toFixed(1) || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.pendingRequests || 0}</div>
          </CardContent>
        </Card>
      </div>

      {data?.monthlyTrends && data.monthlyTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Monthly Leave Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={350}>
              <LineChart data={data.monthlyTrends}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='month' />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type='monotone' dataKey='pending' stroke='#f59e0b' name='Pending' />
                <Line type='monotone' dataKey='approved' stroke='#10b981' name='Approved' />
                <Line type='monotone' dataKey='rejected' stroke='#ef4444' name='Rejected' />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.leaveByDepartment && data.leaveByDepartment.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Leaves by Department</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={350}>
              <BarChart data={data.leaveByDepartment}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='departmentName' angle={-45} textAnchor='end' height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey='totalLeaves' fill='#3b82f6' name='Total Leaves' />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.leaveByType && data.leaveByType.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Leaves by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <PieChart>
                <Pie
                  data={data.leaveByType}
                  cx='50%'
                  cy='50%'
                  labelLine={false}
                  label={({ name, percent, payload }) => {
                    const leaveTypeName = (payload as any)?.leaveTypeName || name
                    return `${leaveTypeName} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }}
                  outerRadius={100}
                  fill='#8884d8'
                  dataKey='count'
                >
                  {data.leaveByType.map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
