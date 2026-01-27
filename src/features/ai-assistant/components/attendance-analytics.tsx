import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface AttendanceAnalyticsProps {
  data: any
}

export function AttendanceAnalytics({ data }: AttendanceAnalyticsProps) {
  return (
    <div className='space-y-4'>
      <div className='grid gap-4 md:grid-cols-3'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Attendance Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.averageAttendanceRate?.toFixed(1) || 0}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Avg Work Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.averageWorkHours?.toFixed(1) || 0}h</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Total Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.totalAttendanceRecords || 0}</div>
          </CardContent>
        </Card>
      </div>

      {data?.dailyTrends && data.dailyTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Daily Attendance Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={350}>
              <LineChart data={data.dailyTrends}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='date' tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type='monotone' dataKey='presentCount' stroke='#10b981' name='Present' />
                <Line type='monotone' dataKey='absentCount' stroke='#ef4444' name='Absent' />
                <Line type='monotone' dataKey='lateCount' stroke='#f59e0b' name='Late' />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.attendanceByDepartment && data.attendanceByDepartment.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Attendance by Department</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={350}>
              <BarChart data={data.attendanceByDepartment}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='departmentName' angle={-45} textAnchor='end' height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey='attendanceRate' fill='#10b981' name='Attendance Rate %' />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.lateArrivalAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle>Late Arrival Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-2'>
              <div>
                <div className='text-sm text-muted-foreground'>Total Late Arrivals</div>
                <div className='text-2xl font-bold'>{data.lateArrivalAnalysis.totalLateArrivals || 0}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Late Arrival Rate</div>
                <div className='text-2xl font-bold'>{data.lateArrivalAnalysis.lateArrivalRate?.toFixed(1) || 0}%</div>
              </div>
            </div>
            {data.lateArrivalAnalysis.topLateArrivers && data.lateArrivalAnalysis.topLateArrivers.length > 0 && (
              <div className='mt-4'>
                <h4 className='font-semibold mb-2'>Top Late Arrivers</h4>
                <div className='space-y-2'>
                  {data.lateArrivalAnalysis.topLateArrivers.map((employee: any, index: number) => (
                    <div key={index} className='flex justify-between p-2 rounded border'>
                      <span>{employee.name}</span>
                      <span className='font-medium'>{employee.lateCount} times</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {data?.workLocationDistribution && (
        <Card>
          <CardHeader>
            <CardTitle>Work Location Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-4'>
              <div>
                <div className='text-sm text-muted-foreground'>Office</div>
                <div className='text-2xl font-bold'>{data.workLocationDistribution.officeCount || 0}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Remote</div>
                <div className='text-2xl font-bold'>{data.workLocationDistribution.remoteCount || 0}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>On-Site</div>
                <div className='text-2xl font-bold'>{data.workLocationDistribution.onSiteCount || 0}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Remote %</div>
                <div className='text-2xl font-bold'>{data.workLocationDistribution.remoteWorkPercentage?.toFixed(1) || 0}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
