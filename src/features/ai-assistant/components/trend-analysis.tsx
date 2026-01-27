import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TrendAnalysisProps {
  data: any
}

export function TrendAnalysis({ data }: TrendAnalysisProps) {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className='h-4 w-4 text-green-500' />
      case 'down':
        return <TrendingDown className='h-4 w-4 text-red-500' />
      default:
        return <Minus className='h-4 w-4 text-gray-500' />
    }
  }

  return (
    <div className='space-y-4'>
      {data?.employeeTrends && data.employeeTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Employee Trends</CardTitle>
            <CardDescription>Monthly employee hiring trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <LineChart data={data.employeeTrends}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='month' />
                <YAxis />
                <Tooltip />
                <Line type='monotone' dataKey='value' stroke='#3b82f6' name='New Hires' />
              </LineChart>
            </ResponsiveContainer>
            <div className='mt-4 space-y-2'>
              {data.employeeTrends.map((trend: any, index: number) => (
                <div key={index} className='flex items-center justify-between p-2 rounded border'>
                  <span className='text-sm'>{trend.month}</span>
                  <div className='flex items-center gap-2'>
                    <span className='font-medium'>{trend.value}</span>
                    {getTrendIcon(trend.trend)}
                    {trend.changePercentage !== 0 && (
                      <span className={cn(
                        'text-xs',
                        trend.changePercentage > 0 ? 'text-green-500' : 'text-red-500'
                      )}>
                        {trend.changePercentage > 0 ? '+' : ''}{trend.changePercentage.toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {data?.leaveTrends && data.leaveTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Leave Trends</CardTitle>
            <CardDescription>Monthly leave request trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <LineChart data={data.leaveTrends}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='month' />
                <YAxis />
                <Tooltip />
                <Line type='monotone' dataKey='value' stroke='#10b981' name='Leave Requests' />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.attendanceTrends && data.attendanceTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Attendance Trends</CardTitle>
            <CardDescription>Monthly attendance rate trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <LineChart data={data.attendanceTrends}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='month' />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                <Line type='monotone' dataKey='value' stroke='#f59e0b' name='Attendance Rate %' />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {data?.taskTrends && data.taskTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Task Trends</CardTitle>
            <CardDescription>Monthly task creation trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <LineChart data={data.taskTrends}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='month' />
                <YAxis />
                <Tooltip />
                <Line type='monotone' dataKey='value' stroke='#8b5cf6' name='Tasks Created' />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
