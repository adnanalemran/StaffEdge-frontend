import { CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHoliday } from './holiday-provider'
import { useAuthStore } from '@/stores/auth-store'

export function HolidayPrimaryButtons() {
  const { setOpen } = useHoliday()
  const { auth } = useAuthStore()
  const userRole = auth.user?.userRole ?? 0

  // Assuming Role.Employee = 2 based on existing usage
  const isEmployee = userRole === 2

  if (isEmployee) {
    // Employees should only see the holiday list, no add button
    return null
  }

  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={() => setOpen('add')}>
        <span>Add Holiday</span> <CalendarPlus size={18} />
      </Button>
    </div>
  )
}

