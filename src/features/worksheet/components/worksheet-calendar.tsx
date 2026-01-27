import { useState, useMemo } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isWithinInterval } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus, Clock, Calendar, Building2, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { WorkRecord, Employee, WorkDay, Holiday } from '../types'
import { WorkRecordDialog } from './work-record-dialog'
import { cn } from '@/lib/utils'

// Map day names to day of week numbers (0 = Sunday, 1 = Monday, etc.)
const dayNameToNumber: Record<string, number> = {
  'sunday': 0,
  'Sunday': 0,
  'monday': 1,
  'Monday': 1,
  'tuesday': 2,
  'Tuesday': 2,
  'wednesday': 3,
  'Wednesday': 3,
  'thursday': 4,
  'Thursday': 4,
  'friday': 5,
  'Friday': 5,
  'saturday': 6,
  'Saturday': 6,
}

interface WorksheetCalendarProps {
  employees: Employee[]
  workRecords: WorkRecord[]
  workDays: WorkDay[]
  holidays: Holiday[]
  onAddRecord: (record: WorkRecord) => void
  onUpdateRecord: (record: WorkRecord) => void
  isEmployeeView?: boolean
}

export function WorksheetCalendar({
  employees,
  workRecords,
  workDays,
  holidays,
  onAddRecord,
  onUpdateRecord,
  isEmployeeView,
}: WorksheetCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedCell, setSelectedCell] = useState<{
    employeeId: string
    date: string
  } | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const monthName = format(currentDate, 'MMMM yyyy')
  const primaryEmployeeId = employees[0]?.id

  // Build a month grid (7 columns x 4-5 rows) with leading/trailing blanks
  const calendarDays = useMemo(() => {
    const days: (Date | null)[] = []
    const firstDayOfWeek = getDay(monthStart) // 0 = Sunday

    // Leading empty cells before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null)
    }

    // Actual days of the month
    daysInMonth.forEach((day) => days.push(day))

    // Trailing empty cells to complete the last week
    while (days.length % 7 !== 0) {
      days.push(null)
    }

    return days
  }, [monthStart, daysInMonth])

  // Calculate statistics for the current month
  const statistics = useMemo(() => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)
    
    // Filter work records for the current month
    const monthRecords = workRecords.filter((record) => {
      const recordDate = new Date(record.date)
      return isWithinInterval(recordDate, { start: monthStart, end: monthEnd })
    })

    // Calculate totals
    const totalWorkHours = monthRecords.reduce((sum, record) => sum + (record.workingHours || 0), 0)
    
    // Count unique dates (working days)
    const uniqueDates = new Set(monthRecords.map((record) => record.date))
    const totalWorkingDays = uniqueDates.size
    
    // Count unique office and remote days (by date)
    const officeDates = new Set(
      monthRecords
        .filter((record) => record.workLocation === 'office')
        .map((record) => record.date)
    )
    const remoteDates = new Set(
      monthRecords
        .filter((record) => record.workLocation === 'remote')
        .map((record) => record.date)
    )

    return {
      totalWorkHours: totalWorkHours.toFixed(1),
      totalWorkingDays,
      officeDays: officeDates.size,
      remoteDays: remoteDates.size,
    }
  }, [workRecords, currentDate])

  // Calculate per-employee statistics for the current month
  const employeeStatistics = useMemo(() => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)
    
    // Filter work records for the current month
    const monthRecords = workRecords.filter((record) => {
      const recordDate = new Date(record.date)
      return isWithinInterval(recordDate, { start: monthStart, end: monthEnd })
    })

    // Group records by employee
    const employeeStatsMap = new Map<string, {
      employee: Employee
      totalWorkHours: number
      totalWorkingDays: number
      officeDays: number
      remoteDays: number
    }>()

    employees.forEach((employee) => {
      employeeStatsMap.set(employee.id, {
        employee,
        totalWorkHours: 0,
        totalWorkingDays: 0,
        officeDays: 0,
        remoteDays: 0,
      })
    })

    // Calculate statistics for each employee
    monthRecords.forEach((record) => {
      const stats = employeeStatsMap.get(record.employeeId)
      if (stats) {
        stats.totalWorkHours += record.workingHours || 0
      }
    })

    // Count unique dates per employee
    employees.forEach((employee) => {
      const employeeRecords = monthRecords.filter((r) => r.employeeId === employee.id)
      const stats = employeeStatsMap.get(employee.id)
      if (stats) {
        const uniqueDates = new Set(employeeRecords.map((r) => r.date))
        stats.totalWorkingDays = uniqueDates.size

        const officeDates = new Set(
          employeeRecords
            .filter((r) => r.workLocation === 'office')
            .map((r) => r.date)
        )
        stats.officeDays = officeDates.size

        const remoteDates = new Set(
          employeeRecords
            .filter((r) => r.workLocation === 'remote')
            .map((r) => r.date)
        )
        stats.remoteDays = remoteDates.size
      }
    })

    return Array.from(employeeStatsMap.values())
  }, [workRecords, currentDate, employees])

  // Create a map of day numbers to isActive status
  const weekendDaysMap = useMemo(() => {
    const map: Record<number, boolean> = {}
    if (workDays && workDays.length > 0) {
      workDays.forEach((workDay) => {
        const dayNumber = dayNameToNumber[workDay.name]
        if (dayNumber !== undefined) {
          // If isActive is false, it's a weekend day
          map[dayNumber] = !workDay.isActive
        }
      })
    }
    return map
  }, [workDays])

  // Check if a date is a weekend day based on work days configuration
  const isWeekendDay = (day: Date): boolean => {
    const dayOfWeek = getDay(day)
    // Check if this day is marked as weekend in the work days configuration
    return weekendDaysMap[dayOfWeek] === true
  }

  // Create a set of holiday dates (only active holidays)
  const holidayDatesSet = useMemo(() => {
    const set = new Set<string>()
    holidays
      .filter((holiday) => holiday.isActive)
      .forEach((holiday) => {
        const dateStr = format(new Date(holiday.date), 'yyyy-MM-dd')
        set.add(dateStr)
      })
    return set
  }, [holidays])

  // Check if a date is a holiday
  const isHoliday = (day: Date): boolean => {
    const dateStr = format(day, 'yyyy-MM-dd')
    return holidayDatesSet.has(dateStr)
  }

  // Get holiday name for a date
  const getHolidayName = (day: Date): string | undefined => {
    const dateStr = format(day, 'yyyy-MM-dd')
    const holiday = holidays.find(
      (h) => h.isActive && format(new Date(h.date), 'yyyy-MM-dd') === dateStr
    )
    return holiday?.name
  }

  const handlePreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    )
  }

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    )
  }

  const handleMonthChange = (monthIndex: string) => {
    const month = parseInt(monthIndex)
    setCurrentDate(new Date(currentDate.getFullYear(), month, 1))
  }

  const handleYearChange = (year: string) => {
    const yearNum = parseInt(year)
    setCurrentDate(new Date(yearNum, currentDate.getMonth(), 1))
  }

  const handleCellClick = (employeeId: string, date: string) => {
    // Don't allow clicking on holidays
    const dateObj = new Date(date)
    if (isHoliday(dateObj)) {
      return
    }
    setSelectedCell({ employeeId, date })
    setIsDialogOpen(true)
  }

  const getRecordForCell = (employeeId: string, date: string): WorkRecord | undefined => {
    return workRecords.find(
      (record) =>
        record.employeeId === employeeId &&
        format(new Date(record.date), 'yyyy-MM-dd') === date
    )
  }

  const selectedRecord = useMemo(() => {
    if (!selectedCell) return undefined
    return getRecordForCell(selectedCell.employeeId, selectedCell.date)
  }, [selectedCell, workRecords])

  const handleDialogSubmit = (record: WorkRecord) => {
    if (selectedRecord?.id) {
      onUpdateRecord(record)
    } else {
      onAddRecord(record)
    }
  }

  const selectedEmployee = employees.find(
    (emp) => emp.id === selectedCell?.employeeId
  )

  // Generate month options
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i.toString(),
    label: format(new Date(2024, i, 1), 'MMMM'),
  }))

  // Generate year options (current year ± 5 years)
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 11 }, (_, i) => ({
    value: (currentYear - 5 + i).toString(),
    label: (currentYear - 5 + i).toString(),
  }))

  return (
    <div className='space-y-4'>
      {/* Statistics Summary */}
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Work Hours</CardTitle>
            <Clock className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{statistics.totalWorkHours}h</div>
            <p className='text-xs text-muted-foreground'>This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Working Days</CardTitle>
            <Calendar className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{statistics.totalWorkingDays}</div>
            <p className='text-xs text-muted-foreground'>Days with records</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Office Days</CardTitle>
            <Building2 className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{statistics.officeDays}</div>
            <p className='text-xs text-muted-foreground'>Office work days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Remote Days</CardTitle>
            <Home className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{statistics.remoteDays}</div>
            <p className='text-xs text-muted-foreground'>Remote work days</p>
          </CardContent>
        </Card>
      </div>

      {/* Employee Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Employee Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='rounded-md border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead className='text-right'>Total Hours</TableHead>
                  <TableHead className='text-right'>Working Days</TableHead>
                  <TableHead className='text-right'>Office Days</TableHead>
                  <TableHead className='text-right'>Remote Days</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employeeStatistics.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className='text-center text-muted-foreground'>
                      No work records found for this month
                    </TableCell>
                  </TableRow>
                ) : (
                  employeeStatistics.map((stat) => (
                    <TableRow key={stat.employee.id}>
                      <TableCell className='font-medium'>
                        {stat.employee.firstName} {stat.employee.lastName}
                        {stat.employee.email && (
                          <div className='text-xs text-muted-foreground'>
                            {stat.employee.email}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className='text-right font-semibold'>
                        {stat.totalWorkHours.toFixed(1)}h
                      </TableCell>
                      <TableCell className='text-right'>{stat.totalWorkingDays}</TableCell>
                      <TableCell className='text-right'>{stat.officeDays}</TableCell>
                      <TableCell className='text-right'>{stat.remoteDays}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Month/Year Selector */}
      <div className='flex items-center justify-between gap-4'>
        <div className='flex items-center gap-2'>
          <Button
            variant='outline'
            size='icon'
            onClick={handlePreviousMonth}
            className='h-9 w-9'
          >
            <ChevronLeft className='h-4 w-4' />
          </Button>

          <div className='flex items-center gap-2'>
            <Select
              value={currentDate.getMonth().toString()}
              onValueChange={handleMonthChange}
            >
              <SelectTrigger className='w-[140px]'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((month) => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={currentDate.getFullYear().toString()}
              onValueChange={handleYearChange}
            >
              <SelectTrigger className='w-[100px]'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year.value} value={year.value}>
                    {year.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant='outline'
            size='icon'
            onClick={handleNextMonth}
            className='h-9 w-9'
          >
            <ChevronRight className='h-4 w-4' />
          </Button>

          <Button
            variant='ghost'
            size='sm'
            onClick={() => setCurrentDate(new Date())}
            className='ml-2 text-xs'
          >
            Today
          </Button>
        </div>

        <div className='text-sm font-medium'>{monthName}</div>
      </div>

      {/* Calendar Grid */}
      {isEmployeeView && primaryEmployeeId ? (
        // Employee view: real month calendar (7 x 4-5) for a single employee
        <div className='rounded-lg border p-4'>
          <div className='grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-muted-foreground'>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className='grid grid-cols-7 gap-2'>
            {calendarDays.map((day, index) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${index}`}
                    className='h-20 rounded-md border bg-muted/30'
                  />
                )
              }

              const dateStr = format(day, 'yyyy-MM-dd')
              const record = getRecordForCell(primaryEmployeeId, dateStr)
              const isWeekend = isWeekendDay(day)
              const isHolidayDate = isHoliday(day)
              const holidayName = getHolidayName(day)

              return (
                <button
                  key={dateStr}
                  type='button'
                  onClick={() => handleCellClick(primaryEmployeeId, dateStr)}
                  disabled={isHolidayDate}
                  className={cn(
                    'flex h-20 flex-col items-start justify-start rounded-md border p-1 text-left text-xs transition-colors',
                    isWeekend && 'bg-amber-50 dark:bg-amber-950/20',
                    isHolidayDate &&
                      'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800 cursor-not-allowed opacity-80',
                    record && 'border-primary bg-primary/10'
                  )}
                  title={
                    isHolidayDate
                      ? holidayName
                      : record
                      ? record.task
                      : undefined
                  }
                >
                  <div className='flex w-full items-center justify-between'>
                    <span className='text-xs font-semibold'>
                      {format(day, 'd')}
                    </span>
                    {record && (
                      <span className='text-[10px] font-medium text-muted-foreground'>
                        {record.workingHours}h
                      </span>
                    )}
                  </div>
                  {isHolidayDate && holidayName && (
                    <span className='mt-1 line-clamp-2 text-[10px] text-red-600 dark:text-red-400'>
                      {holidayName}
                    </span>
                  )}
                  {record && (
                    <span className='mt-1 line-clamp-2 text-[10px]'>
                      {record.task}
                    </span>
                  )}
                  {!record && !isHolidayDate && (
                    <div className='mt-auto flex w-full items-center justify-center text-muted-foreground'>
                      <Plus className='h-3 w-3' />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        // Manager/admin view: employees vs days table
        <div className='rounded-lg border overflow-hidden'>
          <div className='overflow-x-auto'>
            <div className='inline-block min-w-full'>
              <table className='w-full border-collapse'>
                <thead>
                  <tr className='bg-muted/50'>
                    <th className='sticky left-0 z-10 min-w-[200px] border-r border-b bg-muted/50 p-2 text-left font-semibold'>
                      Employee
                    </th>
                    {daysInMonth.map((day, index) => {
                      const isWeekend = isWeekendDay(day)
                      const isHolidayDate = isHoliday(day)
                      const holidayName = getHolidayName(day)
                      return (
                        <th
                          key={day.toISOString()}
                          className={cn(
                            'min-w-[120px] border-r border-b p-2 text-center text-xs font-semibold',
                            index === daysInMonth.length - 1 && 'border-r-0',
                            isWeekend &&
                              'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800',
                            isHolidayDate &&
                              'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                          )}
                          title={holidayName}
                        >
                          <div className='flex flex-col'>
                            <span className='text-xs text-muted-foreground'>
                              {format(day, 'EEE')}
                            </span>
                            <span
                              className={cn(
                                isWeekend &&
                                  'font-bold text-amber-700 dark:text-amber-400',
                                isHolidayDate &&
                                  'font-bold text-red-700 dark:text-red-400'
                              )}
                            >
                              {format(day, 'd')}
                            </span>
                            {isHolidayDate && holidayName && (
                              <span
                                className='text-[10px] text-red-600 dark:text-red-400 truncate'
                                title={holidayName}
                              >
                                {holidayName}
                              </span>
                            )}
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id} className='hover:bg-muted/30'>
                      <td className='sticky left-0 z-10 border-r border-b bg-background p-2 font-medium'>
                        <div className='flex flex-col'>
                          <span className='font-semibold'>
                            {employee.firstName} {employee.lastName}
                          </span>
                          {employee.email && (
                            <span className='text-xs text-muted-foreground'>
                              {employee.email}
                            </span>
                          )}
                        </div>
                      </td>
                      {daysInMonth.map((day, dayIndex) => {
                        const dateStr = format(day, 'yyyy-MM-dd')
                        const record = getRecordForCell(employee.id, dateStr)
                        const isWeekend = isWeekendDay(day)
                        const isHolidayDate = isHoliday(day)
                        const holidayName = getHolidayName(day)

                        return (
                          <td
                            key={`${employee.id}-${dateStr}`}
                            className={cn(
                              'border-r border-b p-1 text-center align-top',
                              dayIndex === daysInMonth.length - 1 &&
                                'border-r-0',
                              isWeekend &&
                                'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-800/50',
                              isHolidayDate &&
                                'bg-red-50/50 dark:bg-red-950/20 border-red-200/50 dark:border-red-800/50'
                            )}
                          >
                            <button
                              type='button'
                              onClick={() =>
                                handleCellClick(employee.id, dateStr)
                              }
                              disabled={isHolidayDate}
                              className={cn(
                                'group relative h-full w-full min-h-[60px] rounded border-2 border-dashed border-transparent p-1 transition-colors',
                                !isHolidayDate &&
                                  'hover:border-primary hover:bg-primary/5',
                                record &&
                                  'border-solid border-primary/30 bg-primary/10',
                                isWeekend &&
                                  !record &&
                                  !isHolidayDate &&
                                  'border-amber-300/50 dark:border-amber-700/50 bg-amber-100/30 dark:bg-amber-900/20',
                                isHolidayDate &&
                                  'border-red-300/50 dark:border-red-700/50 bg-red-100/30 dark:bg-red-900/20 cursor-not-allowed opacity-60'
                              )}
                              title={
                                isHolidayDate ? `Holiday: ${holidayName}` : undefined
                              }
                            >
                              {isHolidayDate ? (
                                <div className='flex h-full flex-col items-center justify-center text-center'>
                                  <span className='text-[10px] font-semibold text-red-700 dark:text-red-400 line-clamp-2'>
                                    {holidayName || 'Holiday'}
                                  </span>
                                </div>
                              ) : record ? (
                                <div className='flex flex-col gap-1 text-left'>
                                  <div className='text-xs font-medium line-clamp-1'>
                                    {record.task}
                                  </div>
                                  <div className='flex items-center justify-between text-xs text-muted-foreground'>
                                    <span>{record.workingHours}h</span>
                                    <span className='rounded bg-primary/20 px-1 text-[10px]'>
                                      {record.workLocation === 'office'
                                        ? 'O'
                                        : 'R'}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className='flex h-full items-center justify-center opacity-0 transition-opacity group-hover:opacity-100'>
                                  <Plus className='h-4 w-4 text-muted-foreground' />
                                </div>
                              )}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Work Record Dialog */}
      {selectedCell && (
        <WorkRecordDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSubmit={handleDialogSubmit}
          record={selectedRecord}
          employeeId={selectedCell.employeeId}
          employeeName={
            selectedEmployee
              ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}`
              : undefined
          }
          date={selectedCell.date}
        />
      )}
    </div>
  )
}

