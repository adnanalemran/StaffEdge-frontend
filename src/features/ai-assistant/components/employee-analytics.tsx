import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'

interface EmployeeAnalyticsProps {
  data: any
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']

export function EmployeeAnalytics({ data }: EmployeeAnalyticsProps) {
  const genderData = data?.genderDistribution ? [
    { name: 'Male', value: data.genderDistribution.male },
    { name: 'Female', value: data.genderDistribution.female },
    { name: 'Other', value: data.genderDistribution.other },
    { name: 'Unknown', value: data.genderDistribution.unknown },
  ].filter(item => item.value > 0) : []

  const employmentData = data?.employmentTypeDistribution ? [
    { name: 'Full Time', value: data.employmentTypeDistribution.fullTime },
    { name: 'Part Time', value: data.employmentTypeDistribution.partTime },
    { name: 'Contract', value: data.employmentTypeDistribution.contract },
    { name: 'Intern', value: data.employmentTypeDistribution.intern },
  ].filter(item => item.value > 0) : []

  const departmentData = data?.departmentDistribution?.departments || []

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 md:grid-cols-2'>
        {genderData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Gender Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width='100%' height={300}>
                <PieChart>
                  <Pie
                    data={genderData}
                    cx='50%'
                    cy='50%'
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill='#8884d8'
                    dataKey='value'
                  >
                    {genderData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {employmentData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Employment Type Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width='100%' height={300}>
                <BarChart data={employmentData}>
                  <CartesianGrid strokeDasharray='3 3' />
                  <XAxis dataKey='name' />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey='value' fill='#3b82f6' />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {departmentData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Department Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={400}>
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='departmentName' angle={-45} textAnchor='end' height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey='employeeCount' fill='#10b981' />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.topPerformers && data.topPerformers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Performers</CardTitle>
            <CardDescription>Employees with exceptional performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-2'>
              {data.topPerformers.map((performer: any, index: number) => (
                <div key={index} className='flex items-center justify-between p-3 rounded-lg border'>
                  <div className='flex items-center gap-3'>
                    <CheckCircle2 className='h-5 w-5 text-green-500' />
                    <div>
                      <div className='font-medium'>{performer.name}</div>
                      <div className='text-sm text-muted-foreground'>{performer.department}</div>
                      <div className='text-xs text-muted-foreground mt-1'>{performer.reason}</div>
                    </div>
                  </div>
                  <Badge variant='outline'>Score: {performer.performanceScore.toFixed(2)}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {data?.employeesAtRisk && data.employeesAtRisk.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Employees at Risk</CardTitle>
            <CardDescription>Employees requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-2'>
              {data.employeesAtRisk.map((employee: any, index: number) => (
                <div key={index} className='flex items-center justify-between p-3 rounded-lg border border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950'>
                  <div className='flex items-center gap-3'>
                    <AlertTriangle className='h-5 w-5 text-yellow-500' />
                    <div>
                      <div className='font-medium'>{employee.name}</div>
                      <div className='text-sm text-muted-foreground'>{employee.department}</div>
                      <div className='text-xs text-muted-foreground mt-1'>{employee.riskReason}</div>
                    </div>
                  </div>
                  <Badge variant={employee.riskLevel === 'high' ? 'destructive' : 'secondary'}>
                    {employee.riskLevel.toUpperCase()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {data?.salaryAnalytics && (
        <Card>
          <CardHeader>
            <CardTitle>Salary Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-4'>
              <div>
                <div className='text-sm text-muted-foreground'>Average</div>
                <div className='text-2xl font-bold'>${data.salaryAnalytics.averageSalary?.toFixed(0)}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Median</div>
                <div className='text-2xl font-bold'>${data.salaryAnalytics.medianSalary?.toFixed(0)}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Min</div>
                <div className='text-2xl font-bold'>${data.salaryAnalytics.minSalary?.toFixed(0)}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Max</div>
                <div className='text-2xl font-bold'>${data.salaryAnalytics.maxSalary?.toFixed(0)}</div>
              </div>
            </div>
            {data.salaryAnalytics.salaryByDepartment && data.salaryAnalytics.salaryByDepartment.length > 0 && (
              <div className='mt-4'>
                <ResponsiveContainer width='100%' height={300}>
                  <BarChart data={data.salaryAnalytics.salaryByDepartment}>
                    <CartesianGrid strokeDasharray='3 3' />
                    <XAxis dataKey='departmentName' angle={-45} textAnchor='end' height={100} />
                    <YAxis />
                    <Tooltip formatter={(value: number) => `$${value.toFixed(0)}`} />
                    <Bar dataKey='averageSalary' fill='#3b82f6' />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
