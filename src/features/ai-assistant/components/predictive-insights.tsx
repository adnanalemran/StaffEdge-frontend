import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Calendar, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface PredictiveInsightsProps {
  data: any
}

export function PredictiveInsights({ data }: PredictiveInsightsProps) {
  return (
    <div className='space-y-4'>
      {data?.forecastLeave && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Calendar className='h-5 w-5' />
              Leave Forecast
            </CardTitle>
            <CardDescription>Predicted leave requests for next month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              <div>
                <div className='text-sm text-muted-foreground'>Next Month</div>
                <div className='text-2xl font-bold'>{data.forecastLeave.nextMonth}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Predicted Requests</div>
                <div className='text-2xl font-bold'>{data.forecastLeave.predictedLeaveRequests}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Confidence</div>
                <div className='flex items-center gap-2'>
                  <div className='text-2xl font-bold'>{data.forecastLeave.confidence.toFixed(0)}%</div>
                  <Badge variant='outline'>High</Badge>
                </div>
              </div>
              {data.forecastLeave.peakWeek && (
                <div className='p-3 rounded-lg bg-muted'>
                  <div className='text-sm font-medium'>Peak Period</div>
                  <div className='text-sm text-muted-foreground'>{data.forecastLeave.peakWeek}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {data?.forecastAttendance && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Clock className='h-5 w-5' />
              Attendance Forecast
            </CardTitle>
            <CardDescription>Predicted attendance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-3'>
              <div>
                <div className='text-sm text-muted-foreground'>Predicted Rate</div>
                <div className='text-2xl font-bold'>{data.forecastAttendance.predictedAttendanceRate?.toFixed(1) || 0}%</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Avg Hours</div>
                <div className='text-2xl font-bold'>{data.forecastAttendance.predictedAverageHours?.toFixed(1) || 0}h</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Confidence</div>
                <div className='text-2xl font-bold'>{data.forecastAttendance.confidence?.toFixed(0) || 0}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {data?.predictions && data.predictions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <TrendingUp className='h-5 w-5' />
              General Predictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {data.predictions.map((prediction: any, index: number) => (
                <div key={index} className='p-4 rounded-lg border'>
                  <div className='flex items-start justify-between'>
                    <div>
                      <div className='font-semibold'>{prediction.category}</div>
                      <div className='text-sm text-muted-foreground mt-1'>{prediction.prediction}</div>
                      {prediction.predictedDate && (
                        <div className='text-xs text-muted-foreground mt-2'>
                          Expected: {new Date(prediction.predictedDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <Badge variant='outline'>{prediction.confidence.toFixed(0)}%</Badge>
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
