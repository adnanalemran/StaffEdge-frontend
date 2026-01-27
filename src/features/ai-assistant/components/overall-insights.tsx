import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, CheckCircle2, Info, TrendingUp, Users, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface OverallInsightsProps {
  data: any
}

export function OverallInsights({ data }: OverallInsightsProps) {
  const insights = data?.keyInsights || []

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive':
        return <CheckCircle2 className='h-5 w-5 text-green-500' />
      case 'warning':
        return <AlertCircle className='h-5 w-5 text-yellow-500' />
      default:
        return <Info className='h-5 w-5 text-blue-500' />
    }
  }

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Employees</CardTitle>
            <Users className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.totalEmployees || 0}</div>
            <p className='text-xs text-muted-foreground'>
              {data?.activeEmployees || 0} active, {data?.inactiveEmployees || 0} inactive
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Retention Rate</CardTitle>
            <TrendingUp className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.employeeRetentionRate?.toFixed(1) || 0}%</div>
            <p className='text-xs text-muted-foreground'>
              Employee retention rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Avg Tenure</CardTitle>
            <Users className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.averageTenureMonths?.toFixed(1) || 0}</div>
            <p className='text-xs text-muted-foreground'>
              Average months of service
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Departments</CardTitle>
            <Building2 className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data?.totalDepartments || 0}</div>
            <p className='text-xs text-muted-foreground'>
              {data?.mostPopulatedDepartment || 'N/A'} largest
            </p>
          </CardContent>
        </Card>
      </div>

      {insights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Key Insights</CardTitle>
            <CardDescription>AI-generated insights from your data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {insights.map((insight: any, index: number) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-4 rounded-lg border p-4',
                    insight.type === 'positive' && 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950',
                    insight.type === 'warning' && 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950',
                    insight.type === 'info' && 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950'
                  )}
                >
                  {getInsightIcon(insight.type)}
                  <div className='flex-1'>
                    <h4 className='font-semibold'>{insight.title}</h4>
                    <p className='text-sm text-muted-foreground mt-1'>{insight.description}</p>
                    {insight.value !== null && insight.value !== undefined && (
                      <div className='mt-2 text-sm font-medium'>
                        {insight.value.toFixed(1)} {insight.unit || ''}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
