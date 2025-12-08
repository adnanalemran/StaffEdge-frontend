import { useMemo } from 'react'
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Calendar, Gift } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface Holiday {
  id: number
  name: string
  isActive: boolean
  date: string
  description: string
}

interface MonthlyHolidaysProps {
  holidays: Holiday[]
}

export function MonthlyHolidays({ holidays }: MonthlyHolidaysProps) {
  const monthHolidays = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    return holidays
      .filter((holiday) => {
        if (!holiday.isActive) return false
        const holidayDate = new Date(holiday.date)
        return isWithinInterval(holidayDate, { start: monthStart, end: monthEnd })
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }, [holidays])

  const upcomingHolidays = useMemo(() => {
    const today = new Date()
    return monthHolidays.filter(
      (holiday) => new Date(holiday.date) >= today
    )
  }, [monthHolidays])

  if (monthHolidays.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Calendar className='h-5 w-5' />
            This Month's Holidays
          </CardTitle>
          <CardDescription>
            No holidays scheduled for this month
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Calendar className='h-5 w-5' />
          This Month's Holidays
        </CardTitle>
        <CardDescription>
          {monthHolidays.length} holiday{monthHolidays.length !== 1 ? 's' : ''} this month
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-3'>
          {monthHolidays.map((holiday) => {
            const holidayDate = new Date(holiday.date)
            const isUpcoming = upcomingHolidays.some((h) => h.id === holiday.id)
            const isToday =
              format(holidayDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

            return (
              <div
                key={holiday.id}
                className={cn(
                  'flex items-center justify-between rounded-lg border p-3',
                  isToday && 'bg-primary/5 border-primary/20'
                )}
              >
                <div className='flex-1'>
                  <div className='flex items-center gap-2'>
                    <Gift className='h-4 w-4 text-muted-foreground' />
                    <span className='font-medium'>{holiday.name}</span>
                    {isToday && (
                      <Badge variant='default' className='text-xs'>
                        Today
                      </Badge>
                    )}
                    {isUpcoming && !isToday && (
                      <Badge variant='secondary' className='text-xs'>
                        Upcoming
                      </Badge>
                    )}
                  </div>
                  <p className='text-sm text-muted-foreground mt-1'>
                    {format(holidayDate, 'EEEE, MMMM dd, yyyy')}
                  </p>
                  {holiday.description && (
                    <p className='text-xs text-muted-foreground mt-1'>
                      {holiday.description}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

