import { useMemo } from 'react'
import { startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { UserCheck, Calendar, Clock, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

interface LeaveRequest {
  id: number
  employeeId: number
  status: 'Pending' | 'Approved' | 'Rejected'
  startDate: string
  endDate: string
  days: number
}

interface EmployeeStatusProps {
  leaves: LeaveRequest[]
  workRecords: any[]
}

export function EmployeeStatus({ leaves, workRecords }: EmployeeStatusProps) {
  const { user } = useAuthStore((state) => state.auth)
  const userId = user?.id

  const status = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    // Convert userId to number for consistent comparison with leave.employeeId
    const userIdNum = typeof userId === 'string' ? parseInt(userId, 10) : userId
    const userIdStr = userId?.toString()

    // Filter user's leaves - compare as numbers
    const userLeaves = leaves.filter((leave) => {
      const leaveEmployeeId = typeof leave.employeeId === 'string' 
        ? parseInt(leave.employeeId, 10) 
        : leave.employeeId
      return leaveEmployeeId === userIdNum
    })

    // Pending leaves
    const pendingLeaves = userLeaves.filter(
      (leave) => leave.status === 'Pending'
    )

    // Approved leaves this month
    const approvedLeavesThisMonth = userLeaves.filter((leave) => {
      if (leave.status !== 'Approved') return false
      const startDate = new Date(leave.startDate)
      const endDate = new Date(leave.endDate)
      return (
        isWithinInterval(startDate, { start: monthStart, end: monthEnd }) ||
        isWithinInterval(endDate, { start: monthStart, end: monthEnd })
      )
    })

    // Upcoming approved leaves
    const upcomingLeaves = userLeaves.filter((leave) => {
      if (leave.status !== 'Approved') return false
      return new Date(leave.startDate) > now
    })

    // Total leave days this month
    const leaveDaysThisMonth = approvedLeavesThisMonth.reduce(
      (sum, leave) => sum + leave.days,
      0
    )

    // Work records this month - compare as strings (workRecords use string IDs)
    const monthRecords = workRecords.filter((record: any) => {
      const recordEmployeeId = typeof record.employeeId === 'number'
        ? record.employeeId.toString()
        : record.employeeId
      if (recordEmployeeId !== userIdStr) return false
      const recordDate = new Date(record.date)
      return isWithinInterval(recordDate, { start: monthStart, end: monthEnd })
    })

    const attendanceDays = monthRecords.length

    return {
      pendingLeaves: pendingLeaves.length,
      upcomingLeaves: upcomingLeaves.length,
      leaveDaysThisMonth,
      attendanceDays,
      totalLeaves: userLeaves.length,
    }
  }, [leaves, workRecords, userId])

  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Attendance</CardTitle>
          <UserCheck className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{status.attendanceDays}</div>
          <p className='text-muted-foreground text-xs'>
            Days worked this month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Leave Days</CardTitle>
          <Calendar className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{status.leaveDaysThisMonth}</div>
          <p className='text-muted-foreground text-xs'>
            Days on leave this month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Pending Leaves</CardTitle>
          <Clock className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{status.pendingLeaves}</div>
          <p className='text-muted-foreground text-xs'>
            Leave requests pending approval
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Upcoming Leaves</CardTitle>
          <AlertCircle className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{status.upcomingLeaves}</div>
          <p className='text-muted-foreground text-xs'>
            Approved leaves coming up
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

