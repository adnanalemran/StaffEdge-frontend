import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import http from '@/utils/BaseURL'
import { Calendar } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

export function LeaveBalanceCard() {
  const { auth } = useAuthStore()
  const userId = auth.user?.id

  const { data: response, isLoading } = useQuery({
    queryKey: ['LeaveBalance', userId],
    queryFn: async () => {
      if (!userId) {
        throw new Error('User ID is required')
      }
      const res = await http.get(`/Leave/balance?userId=${userId}`)
      // Response format: { userId, balances: [{ id, leaveTypeName, ... }] }
      const responseData = res?.data || {}
      return {
        userId: responseData.userId || responseData.UserId,
        userName: responseData.userName || responseData.UserName,
        balances: (responseData.balances || responseData.Balances || []).map((balance: any) => ({
          id: balance.id,
          userId: balance.userId || balance.UserId,
          userName: balance.userName || balance.UserName,
          leaveBalanceId: balance.leaveBalanceId || balance.LeaveBalanceId,
          leaveBalance: balance.leaveBalance || balance.LeaveBalance || {},
          leaveBalanceName: (balance.leaveBalance || balance.LeaveBalance)?.name || balance.leaveBalanceName || balance.LeaveBalanceName,
          totalDays: balance.totalDays || balance.TotalDays || 0,
          usedDays: balance.usedDays || balance.UsedDays || 0,
          availableDays: balance.availableDays || balance.AvailableDays || 0,
        }))
      }
    },
    enabled: !!userId, // Only run query if userId exists
  })

  const balances = response?.balances || []

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Leave Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-sm text-muted-foreground'>Loading...</p>
        </CardContent>
      </Card>
    )
  }

  if (balances.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Calendar className='h-5 w-5' />
            My Leave Balance
          </CardTitle>
          <CardDescription>No leave balances allocated yet</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Calendar className='h-5 w-5' />
          My Leave Balance
        </CardTitle>
        <CardDescription>
          {response?.userName && `User: ${response.userName} (ID: ${response.userId})`}
          {!response?.userName && 'Your available leave days by type'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {balances.map((balance: any) => (
            <div
              key={balance.leaveBalanceId || balance.id}
              className='rounded-lg border p-4 space-y-2'
            >
              <div className='flex items-center justify-between'>
                <span className='font-medium text-sm'>
                  {balance.leaveBalanceName || `Leave Balance ${balance.leaveBalanceId}`}
                </span>
                <Badge
                  variant={
                    balance.availableDays > 0 ? 'default' : 'secondary'
                  }
                >
                  {balance.availableDays} available
                </Badge>
              </div>
              <div className='text-xs text-muted-foreground space-y-1'>
                {balance.leaveBalance && Object.keys(balance.leaveBalance).length > 0 && (
                  <>
                    <div className='flex justify-between'>
                      <span>Leave Balance:</span>
                      <span className='font-medium'>{balance.leaveBalanceName}</span>
                    </div>
                    {balance.leaveBalance.description && (
                      <div className='text-xs italic text-muted-foreground mb-1'>
                        {balance.leaveBalance.description}
                      </div>
                    )}
                    {balance.leaveBalance.days && (
                      <div className='flex justify-between'>
                        <span>Balance Days:</span>
                        <span>{balance.leaveBalance.days} days</span>
                      </div>
                    )}
                  </>
                )}
                <div className='flex justify-between'>
                  <span>Total:</span>
                  <span>{balance.totalDays} days</span>
                </div>
                <div className='flex justify-between'>
                  <span>Used:</span>
                  <span>{balance.usedDays} days</span>
                </div>
                <div className='flex justify-between font-medium'>
                  <span>Available:</span>
                  <span>{balance.availableDays} days</span>
                </div>
                {balance.id === 0 && (
                  <div className='text-xs text-muted-foreground italic mt-2'>
                    Not allocated yet
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
